const { poolPromise } = require('../src/models/db');
async function expireFirstAd() {
    try {
        const pool = await poolPromise;
        const res = await pool.request().query(`
            UPDATE TOP (1) ADM_Publicidades 
            SET ExpirationDate = DATEADD(day, -1, GETDATE()) 
            WHERE ExpirationDate > GETDATE()
        `);
        console.log("Expirada una publicidad para testing.");
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
expireFirstAd();
