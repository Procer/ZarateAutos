/**
 * ZarateAutos: Inmutabilidad (SOP 01/02)
 * Bloquea ediciones de datos clave tras 120 minutos. Permite sólo bajar precio.
 */
const { poolPromise, sql } = require('../../models/db');

const immutabilityMiddleware = async (req, res, next) => {
    const { id } = req.params;
    const { price } = req.body;

    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input('Id', sql.Int, id)
            .query('SELECT CreatedAt FROM Vehicles WHERE Id = @Id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ error: "Vehículo no encontrado." });
        }

        const vehicle = result.recordset[0];
        const createdAt = new Date(vehicle.CreatedAt);
        const now = new Date();
        const diffMinutes = (now - createdAt) / (1000 * 60);

        if (diffMinutes > 120) {
            const fieldsToChange = Object.keys(req.body);
            const isOnlyPrice = fieldsToChange.length === 1 && fieldsToChange[0] === 'price';

            if (!isOnlyPrice) {
                return res.status(403).json({ error: "Ventana de inmutabilidad cerrada (120 min). Sólo se puede editar el precio." });
            }

            const currentPriceResult = await pool.request()
                .input('Id', sql.Int, id)
                .query('SELECT TOP 1 Value FROM PriceHistory WHERE VehicleId = @Id ORDER BY Timestamp DESC');

            const currentPrice = currentPriceResult.recordset[0]?.Value || 0;

            if (price >= currentPrice) {
                return res.status(403).json({ error: "Anti-especulación: Tras 120 min, solo se permiten bajas de precio." });
            }
        }

        next();
    } catch (err) {
        console.error('Middleware Error:', err);
        res.status(500).json({ error: "Error interno en inmutabilidad." });
    }
};

module.exports = immutabilityMiddleware;
