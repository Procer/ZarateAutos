const { poolPromise } = require('./src/models/db');

async function clearAllData() {
    console.log("🧹 Iniciando limpieza total de publicaciones...");
    try {
        const pool = await poolPromise;
        
        // El orden es importante por las claves foráneas
        await pool.request().query(`
            DELETE FROM InteractionLogs;
            DELETE FROM SearchLogs;
            DELETE FROM VehicleImages;
            DELETE FROM PriceHistory;
            DELETE FROM Vehicles;
            -- Opcional: Resetear los contadores de las Agencias para la prueba
            UPDATE Agencies SET MaxSlots = 100;
        `);

        console.log("✅ Sistema limpio. Todas las publicaciones y registros han sido eliminados.");
        process.exit(0);
    } catch (err) {
        console.error("❌ Error durante la limpieza:", err.message);
        process.exit(1);
    }
}

clearAllData();
