/**
 * Simulated Audit Worker logic without complex queues for testability
 */
const { poolPromise, sql } = require('../models/db');

async function triggerAudit(vehicleId) {
    console.log(`🔍 [GEMA Auditor] Evaluando vehículo ID ${vehicleId}...`);

    // Simular retraso de 3 segundos para el IA analysis
    setTimeout(async () => {
        try {
            const pool = await poolPromise;
            console.log(`✅ [GEMA Auditor] Vehículo ID ${vehicleId} analizado: Aprobado (High Quality Image)`);

            await pool.request()
                .input('Id', sql.Int, vehicleId)
                .input('Status', sql.NVarChar, 'PUBLISHED_EDITABLE')
                .query(`
                    UPDATE Vehicles 
                    SET Status = @Status,
                        UpdatedAt = GETDATE()
                    WHERE Id = @Id
                `);
            console.log(`🌐 [GEMA Auditor] Vehículo ID ${vehicleId} publicado.`);
        } catch (err) {
            console.error('Audit update error:', err);
        }
    }, 3000);
}

module.exports = { triggerAudit };
