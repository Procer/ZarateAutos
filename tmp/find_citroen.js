const { poolPromise } = require('../src/models/db');
(async () => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query("SELECT Id, Make, Model, Version, Year, Status FROM Vehicles WHERE Make LIKE '%CITROEN%'");
        console.log(JSON.stringify(result.recordset, null, 2));
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
})();
