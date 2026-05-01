const { poolPromise } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const res = await pool.request().query("SELECT Id, Make, Model, Status, AgencyId FROM Vehicles");
        console.log("VEHICLES:", JSON.stringify(res.recordset, null, 2));
        process.exit();
    } catch (e) {
        console.error("Error:", e.message);
        process.exit();
    }
}
run();
