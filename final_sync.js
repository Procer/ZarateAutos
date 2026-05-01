const { poolPromise, sql } = require('./src/models/db.js');

async function debugAndFix() {
    try {
        const pool = await poolPromise;
        console.log('1. Asegurando valores por defecto (0) en lugar de NULL...');
        await pool.request().query(`
            UPDATE Vehicles SET 
                ViewsCount = ISNULL(ViewsCount, 0),
                WhatsappClicks = ISNULL(WhatsappClicks, 0),
                ShareCount = ISNULL(ShareCount, 0),
                PdfDownloads = ISNULL(PdfDownloads, 0)
        `);

        console.log('2. Sincronizando con InteractionLogs...');
        await pool.request().query(`
            UPDATE V SET 
                V.ViewsCount = (SELECT COUNT(*) FROM InteractionLogs L WHERE L.VehicleId = V.Id AND L.ActionType = 'MORE_DETAILS'),
                V.WhatsappClicks = (SELECT COUNT(*) FROM InteractionLogs L WHERE L.VehicleId = V.Id AND L.ActionType = 'WHATSAPP'),
                V.ShareCount = (SELECT COUNT(*) FROM InteractionLogs L WHERE L.VehicleId = V.Id AND L.ActionType = 'SHARE'),
                V.PdfDownloads = (SELECT COUNT(*) FROM InteractionLogs L WHERE L.VehicleId = V.Id AND L.ActionType = 'PDF_DOWNLOAD')
            FROM Vehicles V
        `);

        console.log('3. Verificando resultado final...');
        const result = await pool.request().query("SELECT Id, ViewsCount, WhatsappClicks, ShareCount, PdfDownloads FROM Vehicles");
        console.table(result.recordset);

    } catch (err) {
        console.error('Error:', err);
    } finally {
        process.exit();
    }
}

debugAndFix();
