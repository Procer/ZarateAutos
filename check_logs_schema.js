const { poolPromise } = require('./src/models/db.js');
(async () => {
    try {
        const pool = await poolPromise;
        const res = await pool.request().query("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'InteractionLogs'");
        if (res.recordset.length === 0) {
            console.log("LA TABLA InteractionLogs NO EXISTE.");
        } else {
            console.table(res.recordset);
        }
    } catch (e) { console.error(e); }
    process.exit();
})();
