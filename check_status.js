const { poolPromise, sql } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const resTables = await pool.request().query("SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'InteractionLogs'");
        console.log("Tabla InteractionLogs existe:", resTables.recordset.length > 0);
        
        if (resTables.recordset.length > 0) {
            const resCounts = await pool.request().query("SELECT ActionType, COUNT(*) as Total FROM InteractionLogs GROUP BY ActionType");
            console.log("Conteo de interacciones:");
            console.table(resCounts.recordset);
        }
        
        const resVehicles = await pool.request().query("SELECT TOP 5 Id, ViewsCount, WhatsappClicks, ShareCount, PdfDownloads FROM Vehicles");
        console.log("Métricas actuales en Vehicles:");
        console.table(resVehicles.recordset);
        
        process.exit();
    } catch (e) {
        console.error("Error checking InteractionLogs:", e.message);
        process.exit();
    }
}
run();
