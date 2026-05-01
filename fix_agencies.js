const { poolPromise, sql } = require('./src/models/db');
async function run() {
    try {
        const pool = await poolPromise;

        // Asegurar Agencia 1
        await pool.request().query(`
            SET IDENTITY_INSERT Agencies ON;
            IF NOT EXISTS (SELECT 1 FROM Agencies WHERE Id = 1)
            INSERT INTO Agencies (Id, Name, MaxSlots, CreatedAt) VALUES (1, 'Zárate Premium Cars', 100, GETDATE());
            SET IDENTITY_INSERT Agencies OFF;
            UPDATE Agencies SET MaxSlots = 100 WHERE Id = 1;
        `);

        // Asegurar Agencia 2
        await pool.request().query(`
            SET IDENTITY_INSERT Agencies ON;
            IF NOT EXISTS (SELECT 1 FROM Agencies WHERE Id = 2)
            INSERT INTO Agencies (Id, Name, MaxSlots, CreatedAt) VALUES (2, 'Zárate Motors (Agencia 2)', 100, GETDATE());
            SET IDENTITY_INSERT Agencies OFF;
            UPDATE Agencies SET MaxSlots = 100 WHERE Id = 2;
        `);

        console.log("✅ Agencias 1 y 2 aseguradas en la base de datos.");

        // Listar para confirmar
        const res = await pool.request().query("SELECT Id, Name FROM Agencies");
        console.table(res.recordset);

        process.exit();
    } catch (e) {
        console.error("Error:", e.message);
        process.exit();
    }
}
run();
