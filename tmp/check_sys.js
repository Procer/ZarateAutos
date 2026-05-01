const { poolPromise } = require('../src/models/db');
async function run() {
    const pool = await poolPromise;
    try {
        const result = await pool.request().query("SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'SystemSettings'");
        console.log(result.recordset);
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
run();
