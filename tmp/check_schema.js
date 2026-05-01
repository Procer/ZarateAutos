const { poolPromise } = require('../src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const tables = ['Agencies', 'Vehicles', 'Payments'];
        for (let t of tables) {
            try {
                const res = await pool.request().query("SELECT COLUMN_NAME, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = '" + t + "'");
                console.log(`\n--- TABLE: ${t} ---`);
                res.recordset.forEach(c => console.log(`${c.COLUMN_NAME} (${c.DATA_TYPE})`));
            } catch (e) {
                console.log(`\n--- TABLE: ${t} (NOT FOUND) ---`);
            }
        }
        process.exit();
    } catch (e) {
        console.error(e.message);
        process.exit();
    }
}
run();
