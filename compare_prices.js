const { poolPromise } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const resV = await pool.request().input('Id', 3).query("SELECT Price, Currency FROM Vehicles WHERE Id = @Id");
        const resP = await pool.request().input('Id', 3).query("SELECT TOP 1 Value, Currency FROM PriceHistory WHERE VehicleId = @Id ORDER BY Timestamp DESC");

        console.log("VEHICLE TABLE PRICE:", resV.recordset[0]);
        console.log("PRICE HISTORY PRICE:", resP.recordset[0]);

        process.exit();
    } catch (e) {
        console.error("Error:", e.message);
        process.exit();
    }
}
run();
