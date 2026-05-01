const { poolPromise, sql } = require('./src/models/db');
const bcrypt = require('bcryptjs');

async function seedUsers() {
    console.log("🚀 Iniciando carga de usuarios de prueba...");
    try {
        const pool = await poolPromise;
        const salt = await bcrypt.genSalt(10);

        // 1. Limpiar usuarios existentes (excepto SUPERADMIN)
        console.log("[*] Limpiando usuarios antiguos...");
        await pool.request().query("DELETE FROM Users WHERE Role != 'SUPERADMIN'");

        // 2. Crear Agencia 1
        const passAgencia1 = await bcrypt.hash('agencia123', salt);
        await pool.request()
            .input('Email', sql.NVarChar, 'agencia1@test.com')
            .input('Pass', sql.NVarChar, passAgencia1)
            .query("INSERT INTO Users (Email, Password, Role, AgencyId, IsEmailVerified) VALUES (@Email, @Pass, 'ADMIN', 1, 1)");
        console.log("✅ Agencia 1 creada: agencia1@test.com / agencia123");

        // 3. Crear Agencia 2
        const passAgencia2 = await bcrypt.hash('agencia223', salt);
        await pool.request()
            .input('Email', sql.NVarChar, 'agencia2@test.com')
            .input('Pass', sql.NVarChar, passAgencia2)
            .query("INSERT INTO Users (Email, Password, Role, AgencyId, IsEmailVerified) VALUES (@Email, @Pass, 'ADMIN', 2, 1)");
        console.log("✅ Agencia 2 creada: agencia2@test.com / agencia223");

        // 4. Crear Particular
        const passUser = await bcrypt.hash('user123', salt);
        await pool.request()
            .input('Email', sql.NVarChar, 'usuario@test.com')
            .input('Pass', sql.NVarChar, passUser)
            .query("INSERT INTO Users (Email, Password, Role, IsEmailVerified) VALUES (@Email, @Pass, 'PARTICULAR', 1)");
        console.log("✅ Usuario Particular creado: usuario@test.com / user123");

        console.log("\n✨ Base de usuarios lista para pruebas.");
        process.exit(0);
    } catch (err) {
        console.error("❌ Error en el seed:", err.message);
        process.exit(1);
    }
}

seedUsers();
