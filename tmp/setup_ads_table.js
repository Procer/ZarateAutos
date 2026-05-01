const { poolPromise } = require('../src/models/db');
async function run() {
    try {
        const pool = await poolPromise;
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ADM_Publicidades' and xtype='U')
            BEGIN
                CREATE TABLE ADM_Publicidades (
                    Id INT IDENTITY(1,1) PRIMARY KEY,
                    AdvertiserName NVARCHAR(100) NULL,
                    ImageUrl NVARCHAR(MAX) NOT NULL,
                    LinkUrl NVARCHAR(MAX) NULL,
                    IsActive BIT DEFAULT 1,
                    CreatedAt DATETIME DEFAULT GETDATE()
                );
                PRINT 'Tabla ADM_Publicidades creada exitosamente';
            END
            ELSE
            BEGIN
                PRINT 'La tabla ADM_Publicidades ya existe';
            END
        `);
        console.log("Migración ejecutada con éxito.");
        process.exit(0);
    } catch (e) {
        console.error("Error al crear tabla ADS:", e);
        process.exit(1);
    }
}
run();
