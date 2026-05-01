const { poolPromise, sql } = require('./src/models/db.js');

async function testVehicleData() {
    try {
        const pool = await poolPromise;
        const id = 2; // Usamos el ID 2 que sabemos que existe
        
        console.log('--- TEST DATA VEHICLE ID 2 ---');
        const vRes = await pool.request().input('Id', sql.Int, id).query(`
            SELECT v.*, ISNULL(p.Value, 0) as Price, ISNULL(p.Currency, 'USD') as Currency, a.Name as AgencyName
            FROM Vehicles v 
            LEFT JOIN Agencies a ON v.AgencyId = a.Id
            OUTER APPLY (SELECT TOP 1 Value, Currency FROM PriceHistory WHERE VehicleId = v.Id ORDER BY Timestamp DESC) p
            WHERE v.Id = @Id
        `);
        
        if (vRes.recordset.length > 0) {
            const vehicle = vRes.recordset[0];
            console.log('Keys en el objeto:', Object.keys(vehicle));
            console.log('Valores Críticos:');
            console.log('- Make:', vehicle.Make);
            console.log('- Model:', vehicle.Model);
            console.log('- Price:', vehicle.Price);
            console.log('- Currency:', vehicle.Currency);
            console.log('- AgencyName:', vehicle.AgencyName);
        } else {
            console.log('Vehículo no encontrado');
        }

    } catch (err) {
        console.error('Error:', err);
    } finally {
        process.exit();
    }
}

testVehicleData();
