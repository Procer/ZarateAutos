const { poolPromise, sql } = require('../../models/db');
const { triggerAudit } = require('../../workers/audit-worker');

class VehicleController {
    static async createVehicle(req, res) {
        const { vin, make, model, version, year, price, currency, purchasePrice, type, mileage, notes, images, transmission, fuelType, condition } = req.body;
        // Priorizar AgencyId del Token, fallback a body (si es SUPERADMIN)
        const currentAgencyId = req.user.agencyId || req.body.agencyId;

        console.log("DEBUG: createVehicle - agencyId:", currentAgencyId);

        if (!currentAgencyId) return res.status(400).json({ error: "Contexto de agencia no identificado" });

        try {
            const pool = await poolPromise;

            // 0. VALIDAR CRÉDITOS (SLOTS) Y SUSCRIPCIÓN
            const agencyCheck = await pool.request()
                .input('AgencyId', sql.Int, currentAgencyId)
                .query(`
                    SELECT MaxSlots, SubscriptionStatus, NextBillingDate,
                           (SELECT COUNT(*) FROM Vehicles WHERE AgencyId = @AgencyId AND Status != 'ARCHIVED') as CurrentSlots
                    FROM Agencies WHERE Id = @AgencyId
                `);

            if (agencyCheck.recordset.length > 0) {
                const { MaxSlots, CurrentSlots, SubscriptionStatus, NextBillingDate } = agencyCheck.recordset[0];

                // Verificar Gracia de 8 días (Solo si tenía un plan previo)
                const isGracePeriodValid = NextBillingDate ? (new Date(NextBillingDate).getTime() + (8 * 24 * 60 * 60 * 1000) >= Date.now()) : false;
                const isActive = (SubscriptionStatus === 'ACTIVE' || isGracePeriodValid);

                if (!isActive) {
                    return res.status(403).json({
                        error: "Suscripción inactiva o vencida",
                        message: "Tu suscripción no está activa. Por favor, adquiere un plan para comenzar a publicar."
                    });
                }

                if (CurrentSlots >= MaxSlots) {
                    return res.status(403).json({
                        error: "Límite de publicaciones alcanzado",
                        message: `Tu plan actual permite un máximo de ${MaxSlots} vehículos activos. Por favor, adquiere un plan mayor.`
                    });
                }
            } else if (req.user.role !== 'SUPERADMIN') {
                return res.status(403).json({ error: "Tu cuenta no tiene una agencia asignada o permisos para publicar." });
            }

            // 1. Insert Core Vehicle
            const result = await pool.request()
                .input('Vin', sql.NVarChar, vin || 'V-' + Math.random().toString(36).substr(2, 7).toUpperCase())
                .input('AgencyId', sql.Int, currentAgencyId)
                .input('Make', sql.NVarChar, make)
                .input('Model', sql.NVarChar, model)
                .input('Version', sql.NVarChar, version || '')
                .input('Year', sql.Int, year)
                .input('Mileage', sql.Int, mileage || 0)
                .input('Price', sql.Decimal(18, 2), price || 0)
                .input('Currency', sql.NVarChar, currency || 'USD')
                .input('Description', sql.NVarChar, notes)
                .input('VehicleType', sql.NVarChar, type || 'AUTO')
                .input('Transmission', sql.NVarChar, transmission || 'AUTOMATICA')
                .input('FuelType', sql.NVarChar, fuelType || 'NAFTA')
                .input('PurchasePrice', sql.Decimal(18, 2), purchasePrice || 0)
                .input('Condition', sql.NVarChar, condition || 'USADO')
                .query(`
                    INSERT INTO Vehicles (Vin, AgencyId, Make, Model, Version, [Year], Mileage, Price, Currency, Description, VehicleType, Status, Transmission, FuelType, PurchasePrice, Condition)
                    OUTPUT INSERTED.Id
                    VALUES (@Vin, @AgencyId, @Make, @Model, @Version, @Year, @Mileage, @Price, @Currency, @Description, @VehicleType, 'PUBLISHED', @Transmission, @FuelType, @PurchasePrice, @Condition)
                `);

            const vehicleId = result.recordset[0].Id;

            // 2. Insert Price History (Audit Trail)
            await pool.request()
                .input('VehicleId', sql.Int, vehicleId)
                .input('Value', sql.Decimal(18, 2), price)
                .input('Currency', sql.NVarChar, currency || 'USD')
                .input('Reason', sql.NVarChar, 'Precio inicial')
                .query(`
                    INSERT INTO PriceHistory (VehicleId, Value, Currency, Reason)
                    VALUES (@VehicleId, @Value, @Currency, @Reason)
                `);

            // 3. Process Images
            if (images && images.length > 0) {
                const MediaController = require('./media-controller');
                for (let i = 0; i < images.length; i++) {
                    await MediaController.uploadImage({
                        params: { vehicleId },
                        body: { imageBase64: images[i], isPrimary: i === 0 }
                    }, {
                        json: () => { },
                        status: () => ({ json: () => { } })
                    });
                }
            }

            triggerAudit(vehicleId);

            res.status(201).json({ id: vehicleId, message: "Vehículo publicado con datos técnicos completos" });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error al crear: " + err.message });
        }
    }

    static async updatePrice(req, res) {
        const { id } = req.params;
        const { price, currency } = req.body;

        try {
            const pool = await poolPromise;

            // 1. Update Vehicle table (Real-time display)
            await pool.request()
                .input('Id', sql.Int, id)
                .input('Price', sql.Decimal(18, 2), price)
                .input('Currency', sql.NVarChar, currency || 'USD')
                .query(`UPDATE Vehicles SET Price = @Price, Currency = @Currency WHERE Id = @Id`);

            // 2. Insert into History (Audit Trail)
            await pool.request()
                .input('VehicleId', sql.Int, id)
                .input('Value', sql.Decimal(18, 2), price)
                .input('Currency', sql.NVarChar, currency || 'USD')
                .input('Reason', sql.NVarChar, 'Ajuste Inmutable')
                .query(`
                    INSERT INTO PriceHistory (VehicleId, Value, Currency, Reason)
                    VALUES (@VehicleId, @Value, @Currency, @Reason)
                `);

            res.status(200).json({ message: "Precio actualizado." });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error al actualizar" });
        }
    }

    static async updateStatus(req, res) {
        const { id } = req.params;
        const { status } = req.body;

        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('Id', sql.Int, id)
                .input('Status', sql.NVarChar, status)
                .query(`
                    UPDATE Vehicles
                    SET Status = @Status
                    WHERE Id = @Id;
                `);

            if (result.rowsAffected[0] === 0) {
                return res.status(404).json({ error: "Vehículo no encontrado." });
            }

            res.status(200).json({ message: `Estado del vehículo ${id} actualizado a ${status}.` });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error al actualizar estado: " + err.message });
        }
    }

    static async trackMicrosite(req, res) {
        const { id } = req.params;
        try {
            const pool = await poolPromise;
            await pool.request().input('Id', sql.Int, id).query(`
                UPDATE Vehicles SET ShareCount = ISNULL(ShareCount, 0) + 1 WHERE Id = @Id;
                INSERT INTO InteractionLogs (VehicleId, ActionType) VALUES (@Id, 'MICROSITE_LINK');
            `);
            res.json({ success: true });
        } catch (e) { res.status(500).json({ error: e.message }); }
    }

    static async deleteVehicle(req, res) {
        const { id } = req.params;

        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('Id', sql.Int, id)
                .query(`
                    UPDATE Vehicles
                    SET Status = 'ARCHIVED'
                    WHERE Id = @Id;
                `);

            if (result.rowsAffected[0] === 0) {
                return res.status(404).json({ error: "Vehículo no encontrado para archivar." });
            }

            res.status(200).json({ message: `Vehículo ${id} archivado correctamente.` });
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Error al archivar el vehículo: " + err.message });
        }
    }

    static async getMakes(req, res) {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query(`
                SELECT DISTINCT Make FROM Vehicles 
                WHERE Make IS NOT NULL AND Make != ''
                ORDER BY Make ASC
            `);
            let makes = result.recordset.map(r => r.Make.toUpperCase());

            if (makes.length === 0) {
                makes = ['TOYOTA', 'FORD', 'VOLKSWAGEN', 'FIAT', 'CHEVROLET', 'RENAULT', 'PEUGEOT', 'HONDA', 'NISSAN', 'JEEP'];
            }
            res.json([...new Set(makes)]);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }

    static async getModelsByMake(req, res) {
        const { make } = req.params;
        try {
            const pool = await poolPromise;
            const result = await pool.request()
                .input('Make', sql.NVarChar, make)
                .query(`
                    SELECT DISTINCT Model FROM Vehicles 
                    WHERE UPPER(Make) = UPPER(@Make) AND Model IS NOT NULL AND Model != ''
                    ORDER BY Model ASC
                `);
            res.json(result.recordset.map(r => r.Model.toUpperCase()));
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
    static async listVehicles(req, res) {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query("SELECT * FROM Vehicles ORDER BY CreatedAt DESC");
            res.json(result.recordset);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    }
}

module.exports = VehicleController;
