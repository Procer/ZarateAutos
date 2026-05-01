const { poolPromise } = require('./src/models/db.js');
(async () => {
    try {
        const pool = await poolPromise;
        const res = await pool.request().query("SELECT TOP 20 * FROM SearchLogs ORDER BY Id DESC");
        console.log("--- ÚLTIMOS REGISTROS EN SearchLogs ---");
        console.table(res.recordset);

        const counts = await pool.request().query("SELECT COUNT(*) as Total FROM SearchLogs");
        console.log("Total de registros:", counts.recordset[0].Total);

    } catch (e) { console.error(e); }
    process.exit();
})();
