const { poolPromise, sql } = require('./src/models/db');

async function testVehicleDetail() {
    try {
        const pool = await poolPromise;
        const id = 3;

        const vRes = await pool.request().input('Id', sql.Int, id).query(`
            SELECT v.Id, v.Vin, v.Make, v.Model, v.[Year], v.Mileage, v.Description, 
                   v.VehicleType, v.Status, v.Transmission, v.FuelType, v.Condition,
                   v.ViewsCount, v.WhatsappClicks, v.ShareCount,
                   v.CreatedAt, v.AgencyId,
                   ISNULL(p.Value, 0) as Price, ISNULL(p.Currency, 'USD') as Currency, a.Name as AgencyName
            FROM Vehicles v 
            LEFT JOIN Agencies a ON v.AgencyId = a.Id
            OUTER APPLY (SELECT TOP 1 Value, Currency FROM PriceHistory WHERE VehicleId = v.Id ORDER BY Timestamp DESC) p
            WHERE v.Id = @Id
        `);

        console.log("VEHICLE DATA:", JSON.stringify(vRes.recordset[0], null, 2));
        process.exit();
    } catch (e) {
        console.error(e);
        process.exit();
    }
}
testVehicleDetail();
