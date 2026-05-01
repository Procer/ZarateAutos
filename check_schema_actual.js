const { poolPromise } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const res = await pool.request().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Vehicles'");
        console.log("COLUMNS:", res.recordset.map(c => c.COLUMN_NAME).join(', '));
        process.exit();
    } catch (e) {
        console.error("Error:", e.message);
        process.exit();
    }
}
run();
