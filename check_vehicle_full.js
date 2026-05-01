const { poolPromise } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        const res = await pool.request().input('Id', 3).query("SELECT * FROM Vehicles WHERE Id = @Id");
        console.log("VEHICLE 3:", JSON.stringify(res.recordset[0], null, 2));

        const resPrice = await pool.request().input('Id', 3).query("SELECT TOP 1 Value, Currency FROM PriceHistory WHERE VehicleId = @Id ORDER BY Timestamp DESC");
        console.log("PRICE 3:", JSON.stringify(resPrice.recordset[0], null, 2));

        const resImages = await pool.request().input('Id', 3).query("SELECT * FROM VehicleImages WHERE VehicleId = @Id");
        console.log("IMAGES 3:", JSON.stringify(resImages.recordset, null, 2));

        process.exit();
    } catch (e) {
        console.error("Error:", e.message);
        process.exit();
    }
}
run();
