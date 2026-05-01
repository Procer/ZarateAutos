const { poolPromise } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const resAgencies = await pool.request().query("SELECT Id, Name FROM Agencies");
        console.log("AGENCIES:", resAgencies.recordset);

        const resUsers = await pool.request().query("SELECT Email, AgencyId, Role FROM Users");
        console.log("USERS:", resUsers.recordset);

        process.exit();
    } catch (e) {
        console.error("Error:", e.message);
        process.exit();
    }
}
run();
