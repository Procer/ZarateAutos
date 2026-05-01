const cron = require('node-cron');
const { poolPromise, sql } = require('../models/db');

/**
 * Tarea programada para ejecutarse todos los días a las 00:01 AM
 */
cron.schedule('1 0 * * *', async () => {
    console.log('[Billing Worker] Verificando estado de pagos de agencias...');
    const today = new Date();
    const currentDay = today.getDate();

    // La regla de negocio es: si al día 8 no pagó, el día 9 se pausa.
    if (currentDay === 9) {
        try {
            const pool = await poolPromise;
            
            // Pausar agencias cuyo último pago NO sea del mes actual
            // o no tengan pago registrado.
            const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

            const result = await pool.request()
                .input('FirstDay', sql.DateTime, firstDayOfMonth)
                .query(`
                    UPDATE Agencies 
                    SET SubscriptionStatus = 'PAUSED'
                    WHERE SubscriptionStatus = 'ACTIVE' 
                      AND (LastPaymentDate IS NULL OR LastPaymentDate < @FirstDay)
                `);

            console.log(`[Billing Worker] Se han pausado ${result.rowsAffected[0]} agencias por falta de pago.`);
        } catch (err) {
            console.error('[Billing Worker] Error en la tarea de pausa:', err);
        }
    }
});

console.log('[Billing Worker] Programado para ejecutarse diariamente.');
