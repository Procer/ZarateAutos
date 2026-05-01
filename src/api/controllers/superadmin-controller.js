const { poolPromise, sql } = require('../../models/db');
const bcrypt = require('bcryptjs');
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PLANS = {
    'PLAN_1': { slots: 1, title: 'Plan 1 Auto' },
    'PLAN_5': { slots: 5, title: 'Plan 5 Autos' },
    'PLAN_15': { slots: 15, title: 'Plan 15 Autos' },
    'PLAN_50': { slots: 50, title: 'Plan 50 Autos' }
};

class SuperAdminController {
    /**
     * Obtiene una vista de 360 grados de todo el portal
     */
    static async getGlobalStats(req, res) {
        try {
            const pool = await poolPromise;
            const stats = await pool.request().query(`
                -- 1. Resumen Financiero
                SELECT ISNULL(SUM(Amount), 0) as TotalRevenue FROM Payments WHERE Status = 'APPROVED';

                -- 2. Estadísticas de Agencias
                SELECT 
                    COUNT(Id) as TotalAgencies,
                    SUM(CASE WHEN SubscriptionStatus = 'ACTIVE' THEN 1 ELSE 0 END) as ActiveAgencies,
                    (SELECT COUNT(*) FROM Vehicles WHERE AgencyId IN (SELECT Id FROM Agencies) AND Status IN ('PUBLISHED', 'ACTIVE', 'PUBLISHED_EDITABLE')) as ActiveAgencyVehicles,
                    (SELECT COUNT(*) FROM Vehicles WHERE AgencyId IN (SELECT Id FROM Agencies) AND Status IN ('VENDIDO', 'SOLDOUT')) as SoldAgencyVehicles
                FROM Agencies;

                -- 3. Estadísticas de Particulares
                SELECT 
                    COUNT(DISTINCT U.Id) as TotalParticulares,
                    SUM(CASE WHEN V.Status IN ('PUBLISHED', 'ACTIVE', 'PUBLISHED_EDITABLE') THEN 1 ELSE 0 END) as ActiveParticularVehicles,
                    SUM(CASE WHEN V.Status IN ('VENDIDO', 'SOLDOUT') THEN 1 ELSE 0 END) as SoldParticularVehicles
                FROM Users U
                LEFT JOIN Vehicles V ON U.Id = V.AgencyId
                WHERE U.AgencyId IS NULL AND U.Role = 'PARTICULAR';

                -- 4. Top Agencias por Recaudación
                SELECT TOP 10 A.Name, ISNULL(SUM(P.Amount), 0) as Revenue
                FROM Agencies A
                LEFT JOIN Payments P ON A.Id = P.AgencyId AND P.Status = 'APPROVED'
                GROUP BY A.Name
                ORDER BY Revenue DESC;
            `);

            res.json({
                revenue: stats.recordsets[0][0],
                agencies: stats.recordsets[1][0],
                particulares: stats.recordsets[2][0],
                topAgencies: stats.recordsets[3]
            });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    /**
     * Gestión de Precios Globales
     */
    static async getSettings(req, res) {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query("SELECT [Value] FROM SystemSettings WHERE [Key] = 'PRICING_TIERS'");
            res.json(JSON.parse(result.recordset[0].Value));
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async updatePricing(req, res) {
        const { tiers } = req.body;
        try {
            const pool = await poolPromise;
            await pool.request()
                .input('Value', sql.NVarChar, JSON.stringify(tiers))
                .query("UPDATE SystemSettings SET [Value] = @Value, LastUpdated = GETDATE() WHERE [Key] = 'PRICING_TIERS'");
            res.json({ message: "Precios actualizados globalmente" });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }
    /**
     * Obtiene todas las agencias registradas
     */
    static async getAllAgencies(req, res) {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query(`
                SELECT A.Id, A.Name, A.MaxSlots, A.SubscriptionStatus, A.NextBillingDate, A.CurrentPlanId,
                       U.Email as AdminEmail,
                       (SELECT COUNT(*) FROM Vehicles WHERE AgencyId = A.Id AND Status IN ('PUBLISHED', 'ACTIVE', 'PUBLISHED_EDITABLE')) as CurrentSlots
                FROM Agencies A
                LEFT JOIN Users U ON A.Id = U.AgencyId AND U.Role = 'ADMIN'
                ORDER BY A.Name ASC
            `);
            res.json(result.recordset);
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    /**
     * Asigna cupos manualmente a una agencia según un PLAN
     */
    static async updateAgencySlots(req, res) {
        const { agencyId, planId } = req.body;

        const plan = PLANS[planId];
        if (!plan) return res.status(400).json({ error: "Plan inválido" });

        try {
            const pool = await poolPromise;
            await pool.request()
                .input('Id', sql.Int, agencyId)
                .input('Slots', sql.Int, plan.slots)
                .input('PlanId', sql.NVarChar, planId)
                .query(`
                    UPDATE Agencies 
                    SET MaxSlots = @Slots,
                        SubscriptionStatus = 'ACTIVE',
                        NextBillingDate = DATEADD(month, 1, GETDATE()),
                        CurrentPlanId = @PlanId
                    WHERE Id = @Id
                `);
            res.json({ success: true, message: `Se han asignado ${plan.slots} cupos (${plan.title}) a la agencia.` });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }
    /**
     * Crea un nuevo usuario (Agencia o Particular) manualmente
     */
    static async createInternalUser(req, res) {
        const { email, password, role, agencyName } = req.body;
        try {
            const pool = await poolPromise;

            // 1. Verificar Email
            const check = await pool.request().input('Email', sql.NVarChar, email).query('SELECT Id FROM Users WHERE Email = @Email');
            if (check.recordset.length > 0) return res.status(400).json({ error: "El email ya está registrado" });

            // 2. Hash Password
            const salt = await bcrypt.genSalt(10);
            const hashed = await bcrypt.hash(password, salt);

            let agencyId = null;

            // 3. Si es Agencia, crear Agencia primero
            if (role === 'ADMIN' && agencyName) {
                const agRes = await pool.request()
                    .input('Name', sql.NVarChar, agencyName)
                    .query(`
                        INSERT INTO Agencies (Name, MaxSlots, SubscriptionStatus) 
                        VALUES (@Name, 0, 'INACTIVE');
                        SELECT SCOPE_IDENTITY() as Id;
                    `);
                agencyId = agRes.recordset[0].Id;
            }

            // 4. Crear Usuario
            await pool.request()
                .input('Email', sql.NVarChar, email)
                .input('Pass', sql.NVarChar, hashed)
                .input('Role', sql.NVarChar, role)
                .input('AgencyId', sql.Int, agencyId)
                .query(`
                    INSERT INTO Users (Email, Password, Role, AgencyId, IsEmailVerified)
                    VALUES (@Email, @Pass, @Role, @AgencyId, 1)
                `);

            res.json({ success: true, message: `Usuario ${role} creado correctamente.` });
        } catch (e) {
            console.error("Error creating user:", e);
            res.status(500).json({ error: e.message });
        }
    }

    /**
     * Obtiene todos los usuarios del sistema para visualización maestra
     */
    static async getAllUsers(req, res) {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query(`
                SELECT U.Id, U.Email, U.Role, A.Name as AgencyName, U.CreatedAt
                FROM Users U
                LEFT JOIN Agencies A ON U.AgencyId = A.Id
                ORDER BY U.CreatedAt DESC
            `);
            res.json(result.recordset);
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    /**
     * Gestión de Publicidades
     */
    static async getAdvertisements(req, res) {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query(`
                SELECT *, 
                       CASE WHEN ExpirationDate < GETDATE() THEN 1 ELSE 0 END as IsExpired 
                FROM ADM_Publicidades 
                ORDER BY CreatedAt DESC
            `);
            res.json(result.recordset);
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async createAdvertisement(req, res) {
        const { AdvertiserName, ImageUrl, imageBase64, LinkUrl } = req.body;
        try {
            let finalImageUrl = ImageUrl || '';

            if (imageBase64) {
                // Remove data:image/...;base64, header
                const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
                const buffer = Buffer.from(base64Data, 'base64');

                // Process with Sharp to optimized WebP
                const filename = `ad_${crypto.randomBytes(4).toString('hex')}.webp`;
                const uploadDir = path.join(__dirname, '../../public-site/assets/uploads');

                if (!fs.existsSync(uploadDir)) {
                    fs.mkdirSync(uploadDir, { recursive: true });
                }

                const filepath = path.join(uploadDir, filename);
                await sharp(buffer)
                    .resize({ width: 1200, withoutEnlargement: true })
                    .webp({ quality: 80 })
                    .toFile(filepath);

                finalImageUrl = `/assets/uploads/${filename}`;
            }

            const pool = await poolPromise;
            await pool.request()
                .input('AdvertiserName', sql.NVarChar, AdvertiserName || '')
                .input('ImageUrl', sql.NVarChar, finalImageUrl)
                .input('LinkUrl', sql.NVarChar, LinkUrl || '')
                .query(`
                    INSERT INTO ADM_Publicidades (AdvertiserName, ImageUrl, LinkUrl, IsActive, CreatedAt, ExpirationDate, ViewsCount, ClicksCount)
                    VALUES (@AdvertiserName, @ImageUrl, @LinkUrl, 1, GETDATE(), DATEADD(month, 1, GETDATE()), 0, 0)
                `);
            res.json({ success: true, message: 'Publicidad creada exitosamente.' });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async editAdvertisement(req, res) {
        const { id } = req.params;
        const { AdvertiserName, LinkUrl } = req.body;
        try {
            const pool = await poolPromise;
            await pool.request()
                .input('Id', sql.Int, id)
                .input('AdvertiserName', sql.NVarChar, AdvertiserName || '')
                .input('LinkUrl', sql.NVarChar, LinkUrl || '')
                .query(`
                    UPDATE ADM_Publicidades 
                    SET AdvertiserName = @AdvertiserName, LinkUrl = @LinkUrl 
                    WHERE Id = @Id
                `);
            res.json({ success: true, message: 'Datos actualizados.' });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async renewAdvertisement(req, res) {
        const { id } = req.params;
        try {
            const pool = await poolPromise;
            await pool.request()
                .input('Id', sql.Int, id)
                .query(`
                    UPDATE ADM_Publicidades 
                    SET ExpirationDate = DATEADD(month, 1, GETDATE()), IsActive = 1
                    WHERE Id = @Id
                `);
            res.json({ success: true, message: 'Publicidad renovada por 1 mes.' });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async toggleAdvertisement(req, res) {
        const { id } = req.params;
        try {
            const pool = await poolPromise;
            await pool.request()
                .input('Id', sql.Int, id)
                .query(`
                    UPDATE ADM_Publicidades SET IsActive = CASE WHEN IsActive = 1 THEN 0 ELSE 1 END WHERE Id = @Id
                `);
            res.json({ success: true, message: 'Estado de publicidad actualizado.' });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async deleteAdvertisement(req, res) {
        const { id } = req.params;
        try {
            const pool = await poolPromise;
            await pool.request()
                .input('Id', sql.Int, id)
                .query(`
                    DELETE FROM ADM_Publicidades WHERE Id = @Id
                `);
            res.json({ success: true, message: 'Publicidad eliminada.' });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async getAdFrequency(req, res) {
        try {
            const pool = await poolPromise;
            await pool.request().query(`IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='SystemSettings' and xtype='U') CREATE TABLE SystemSettings ([Key] NVARCHAR(100) PRIMARY KEY, [Value] NVARCHAR(MAX) NOT NULL, LastUpdated DATETIME DEFAULT GETDATE())`);
            const result = await pool.request().query("SELECT [Value] FROM SystemSettings WHERE [Key] = 'AD_FREQUENCY'");
            if (result.recordset.length === 0) {
                res.json({ frequency: 6 });
            } else {
                res.json({ frequency: parseInt(result.recordset[0].Value) || 6 });
            }
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async updateAdFrequency(req, res) {
        const { frequency } = req.body;
        if (!frequency || isNaN(frequency) || frequency < 1) return res.status(400).json({ error: "Frecuencia inválida" });
        try {
            const pool = await poolPromise;
            await pool.request().query(`IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='SystemSettings' and xtype='U') CREATE TABLE SystemSettings ([Key] NVARCHAR(100) PRIMARY KEY, [Value] NVARCHAR(MAX) NOT NULL, LastUpdated DATETIME DEFAULT GETDATE())`);
            await pool.request()
                .input('Val', sql.NVarChar, frequency.toString())
                .query(`
                    IF EXISTS(SELECT 1 FROM SystemSettings WHERE [Key] = 'AD_FREQUENCY')
                        UPDATE SystemSettings SET [Value] = @Val, LastUpdated = GETDATE() WHERE [Key] = 'AD_FREQUENCY'
                    ELSE
                        INSERT INTO SystemSettings ([Key], [Value]) VALUES ('AD_FREQUENCY', @Val)
                `);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }
}

module.exports = SuperAdminController;
