const { poolPromise } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const res = await pool.request().query("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Agencies'");
        console.log(JSON.stringify(res.recordset, null, 2));
    } catch (e) {
        console.error(e);
    }
    process.exit();
}
run();
