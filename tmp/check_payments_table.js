const { poolPromise } = require('../src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const res = await pool.request().query("SELECT COUNT(*) as count FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Payments'");
        console.log('Payments table exists:', res.recordset[0].count > 0);
        if (res.recordset[0].count > 0) {
            const cols = await pool.request().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Payments'");
            console.log('Columns:', cols.recordset.map(c => c.COLUMN_NAME).join(', '));
        }
        process.exit();
    } catch (e) {
        console.error(e.message);
        process.exit();
    }
}
run();
