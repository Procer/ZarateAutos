const { poolPromise, sql } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const resAgencies = await pool.request().query("SELECT * FROM Agencies");
        console.log("Agencies found:", resAgencies.recordset.length);
        console.table(resAgencies.recordset);

        const resVehicles = await pool.request().query("SELECT COUNT(*) as Total FROM Vehicles");
        console.log("Vehicles total:", resVehicles.recordset[0].Total);

        process.exit();
    } catch (e) {
        console.error("Error:", e.message);
        process.exit();
    }
}
run();
