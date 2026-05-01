const { poolPromise, sql } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const res = await pool.request().query("SELECT TOP 1 * FROM Vehicles");
        console.log(Object.keys(res.recordset[0]));
        process.exit();
    } catch (e) {
        console.error(e);
        process.exit();
    }
}
run();
