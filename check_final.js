const { poolPromise, sql } = require('./src/models/db.js');

async function checkFinal() {
    try {
        const pool = await poolPromise;
        console.log('--- REVISIÓN FINAL DE BASE DE DATOS ---');
        const res = await pool.request().query("SELECT Id, Make, ViewsCount, WhatsappClicks, PdfDownloads, ShareCount FROM Vehicles");
        console.table(res.recordset);
        console.log('✅ Los datos están listos en el servidor.');
    } catch (e) { console.error(e); }
    finally { process.exit(); }
}
checkFinal();
