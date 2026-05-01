const { poolPromise } = require('../src/models/db');
async function run() {
    const pool = await poolPromise;
    try {
        await pool.request().query(`
            IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ViewsCount' AND Object_ID = Object_ID(N'ADM_Publicidades'))
            BEGIN
                ALTER TABLE ADM_Publicidades ADD ViewsCount INT DEFAULT 0;
            END

            IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ClicksCount' AND Object_ID = Object_ID(N'ADM_Publicidades'))
            BEGIN
                ALTER TABLE ADM_Publicidades ADD ClicksCount INT DEFAULT 0;
            END

            IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ExpirationDate' AND Object_ID = Object_ID(N'ADM_Publicidades'))
            BEGIN
                -- Por defecto agregar 30 dias a las ya existentes para que no se caigan
                ALTER TABLE ADM_Publicidades ADD ExpirationDate DATETIME;
            END
        `);
        // Actualizar las viejas
        await pool.request().query(`
            UPDATE ADM_Publicidades SET ExpirationDate = DATEADD(month, 1, CreatedAt) WHERE ExpirationDate IS NULL;
            UPDATE ADM_Publicidades SET ViewsCount = 0 WHERE ViewsCount IS NULL;
            UPDATE ADM_Publicidades SET ClicksCount = 0 WHERE ClicksCount IS NULL;
        `);
        console.log("Migración completada.");
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
run();
