const fetch = require('node-fetch'); // Assuming it might need a polyfill if run in node, but I can just use a script that calls the db logic directly or simulate the req/res.
// Let's use the DB logic directly to see what the controller would return.
const { poolPromise, sql } = require('./src/models/db');

async function testInventory() {
    try {
        const pool = await poolPromise;
        const agencyId = null;
        const make = null;
        const model = null;
        const maxPrice = 999999999;

        let query = `
            SELECT v.Id, v.Make, v.Model, v.[Year], v.Mileage, 
                   ISNULL(v.ViewsCount, 0) as ViewsCount, 
                   v.Description, v.Transmission, v.FuelType, v.VehicleType,
                   ISNULL(v.Price, 0) as Price,
                   ISNULL(v.Currency, 'USD') as Currency,
                   (SELECT ImageUrl FROM VehicleImages WHERE VehicleId = v.Id ORDER BY IsPrimary DESC FOR JSON PATH) as ImagesJson
            FROM Vehicles v
            WHERE v.Status IN ('PUBLISHED', 'ACTIVE', 'PUBLISHED_EDITABLE') 
        `;
        const request = pool.request();
        let finalQuery = `SELECT * FROM (${query}) as X WHERE Price <= @maxPrice ORDER BY Id DESC`;
        request.input('maxPrice', sql.Decimal, maxPrice);
        const result = await request.query(finalQuery);

        console.log("RESULT COUNT:", result.recordset.length);
        console.log("FIRST VEHICLE:", JSON.stringify(result.recordset[0], null, 2));
        process.exit();
    } catch (e) {
        console.error(e);
        process.exit();
    }
}
testInventory();
