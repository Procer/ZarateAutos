const { poolPromise, sql } = require('../../models/db');
const bcrypt = require('bcryptjs');
const AuthController = require('./auth-controller');

class AdminController {
    static async login(req, res) {
        const { email, password } = req.body;
        try {
            const pool = await poolPromise;

            // Buscar por email
            const result = await pool.request()
                .input('Email', sql.NVarChar, email)
                .query('SELECT * FROM Users WHERE Email = @Email');

            if (result.recordset.length === 0) {
                return res.status(401).json({ error: "Credenciales inválidas" });
            }

            const user = result.recordset[0];

            // Validar rol (Solo ADMIN o SUPERADMIN pueden usar este login)
            if (user.Role !== 'ADMIN' && user.Role !== 'SUPERADMIN') {
                return res.status(403).json({ error: "No tiene permisos para acceder al panel de administración" });
            }

            // Comparar contraseña con bcrypt
            let isMatch = false;
            if (user.Password.startsWith('$2a$') || user.Password.startsWith('$2b$')) {
                isMatch = await bcrypt.compare(password, user.Password);
            } else {
                // FALLBACK TEMPORAL (Eliminar tras migración completa!)
                isMatch = (password === user.Password);
            }

            if (!isMatch) {
                return res.status(401).json({ error: "Credenciales inválidas" });
            }

            // Generar Token JWT reutilizando la lógica de AuthController
            const token = AuthController.generateToken(user);

            res.json({
                success: true,
                token,
                user: { id: user.Id, email: user.Email, role: user.Role, agencyId: user.AgencyId }
            });

        } catch (e) {
            console.error("Error en Admin Login:", e);
            res.status(500).json({ error: e.message });
        }
    }

    static async getDashboardInventory(req, res) {
        const { agencyId } = req.query;
        if (!agencyId || agencyId === 'null') return res.json([]);
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('AgencyId', sql.Int, agencyId)
                .query(`
                    SELECT v.*, 
                    (SELECT TOP 1 i.ImageUrl FROM VehicleImages i WHERE i.VehicleId = v.Id ORDER BY i.IsPrimary DESC) as MainImage
                    FROM Vehicles v
                    WHERE v.AgencyId = @AgencyId
                    ORDER BY v.CreatedAt DESC
                `);
            res.json(result.recordset);
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async getAgencyProfile(req, res) {
        const { id } = req.params;
        if (!id || id === 'null') return res.status(400).json({ error: "ID inválido" });
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('Id', sql.Int, id)
                .query('SELECT * FROM Agencies WHERE Id = @Id');

            if (result.recordset.length > 0) res.json(result.recordset[0]);
            else res.status(404).json({ error: "Agencia no encontrada" });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async updateAgencyProfile(req, res) {
        const { id } = req.params;
        if (!id || id === 'null') return res.status(400).json({ error: "ID inválido" });
        const { Name, ContactPhone, Instagram, Location, AboutText } = req.body;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('Id', sql.Int, id)
                .input('Name', sql.NVarChar, Name)
                .input('Phone', sql.NVarChar, ContactPhone)
                .input('Insta', sql.NVarChar, Instagram)
                .input('Loc', sql.NVarChar, Location)
                .input('About', sql.NVarChar, AboutText)
                .query(`
                    UPDATE Agencies 
                    SET Name = @Name, ContactPhone = @Phone, Instagram = @Insta, 
                        Location = @Loc, AboutText = @About 
                    WHERE Id = @Id
                `);
            res.json({ message: "Perfil actualizado correctamente" });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async getSearchStats(req, res) {
        const { agencyId } = req.query;
        try {
            const pool = await poolPromise;

            // 1. Rankings Globales
            const globalTop = await pool.request().query(`
                SELECT TOP 10 Make, Model, COUNT(*) as Count 
                FROM SearchLogs 
                GROUP BY Make, Model 
                ORDER BY Count DESC
            `);

            // 2. Análisis Global (Tráfico y Tendencias)
            const analytics = await pool.request().query(`
                SELECT DATEPART(HOUR, Timestamp) as Label, COUNT(*) as Count FROM SearchLogs GROUP BY DATEPART(HOUR, Timestamp) ORDER BY Label;
                SELECT DATEPART(WEEKDAY, Timestamp) as Label, COUNT(*) as Count FROM SearchLogs GROUP BY DATEPART(WEEKDAY, Timestamp) ORDER BY Label;
                SELECT DATEPART(MONTH, Timestamp) as Label, COUNT(*) as Count FROM SearchLogs GROUP BY DATEPART(MONTH, Timestamp) ORDER BY Label;
                SELECT DATEPART(YEAR, Timestamp) as Label, COUNT(*) as Count FROM SearchLogs GROUP BY DATEPART(YEAR, Timestamp) ORDER BY Label;
                SELECT TOP 15 Make as Label, COUNT(*) as Count FROM SearchLogs WHERE Make != 'ALL' AND Make IS NOT NULL GROUP BY Make ORDER BY Count DESC;
                SELECT TOP 15 Model as Label, COUNT(*) as Count FROM SearchLogs WHERE Model != 'ALL' AND Model IS NOT NULL GROUP BY Model ORDER BY Count DESC;
                SELECT Condition as Label, COUNT(*) as Count FROM SearchLogs WHERE Condition != 'ALL' AND Condition IS NOT NULL GROUP BY Condition;
                SELECT Transmission as Label, COUNT(*) as Count FROM SearchLogs WHERE Transmission != 'ALL' AND Transmission IS NOT NULL GROUP BY Transmission;
                SELECT FuelType as Label, COUNT(*) as Count FROM SearchLogs WHERE FuelType != 'ALL' AND FuelType IS NOT NULL GROUP BY FuelType;
            `);

            // 3. Específico de Agencia (Si se provee ID)
            let conversion = [];
            let intent = { makes: [], models: [], conditions: [], transmissions: [], fuels: [] };

            if (agencyId && agencyId !== 'undefined') {
                const agencyData = await pool.request()
                    .input('AgencyId', sql.Int, agencyId)
                    .query(`
                        SELECT ActionType as Type, COUNT(*) as Count FROM InteractionLogs 
                        WHERE VehicleId IN (SELECT Id FROM Vehicles WHERE AgencyId = @AgencyId) AND CreatedAt >= DATEADD(day, -30, GETDATE())
                        GROUP BY ActionType;

                        SELECT TOP 10 Make as Label, COUNT(*) as Count FROM SearchLogs WHERE AgencyId = @AgencyId AND Make != 'ALL' GROUP BY Make ORDER BY Count DESC;
                        SELECT TOP 10 Model as Label, COUNT(*) as Count FROM SearchLogs WHERE AgencyId = @AgencyId AND Model != 'ALL' GROUP BY Model ORDER BY Count DESC;
                        SELECT Condition as Label, COUNT(*) as Count FROM SearchLogs WHERE AgencyId = @AgencyId AND Condition != 'ALL' GROUP BY Condition;
                        SELECT Transmission as Label, COUNT(*) as Count FROM SearchLogs WHERE AgencyId = @AgencyId AND Transmission != 'ALL' GROUP BY Transmission;
                        SELECT FuelType as Label, COUNT(*) as Count FROM SearchLogs WHERE AgencyId = @AgencyId AND FuelType != 'ALL' GROUP BY FuelType;
                    `);

                conversion = agencyData.recordsets[0];
                intent = {
                    makes: agencyData.recordsets[1],
                    models: agencyData.recordsets[2],
                    conditions: agencyData.recordsets[3],
                    transmissions: agencyData.recordsets[4],
                    fuels: agencyData.recordsets[5]
                };
            }

            res.json({
                globalTop: globalTop.recordset,
                temporal: {
                    byHour: analytics.recordsets[0],
                    byDay: analytics.recordsets[1],
                    byMonth: analytics.recordsets[2],
                    byYear: analytics.recordsets[3]
                },
                categorical: {
                    makes: analytics.recordsets[4],
                    models: analytics.recordsets[5],
                    conditions: analytics.recordsets[6],
                    transmissions: analytics.recordsets[7],
                    fuels: analytics.recordsets[8]
                },
                conversion,
                intent
            });
        } catch (e) {
            console.error("Error en SearchStats:", e);
            res.status(500).json({ error: e.message });
        }
    }
}

module.exports = AdminController;
