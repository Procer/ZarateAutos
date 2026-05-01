const { poolPromise, sql } = require('./src/models/db');
const bcrypt = require('bcryptjs');

async function run() {
    try {
        const pool = await poolPromise;
        const salt = await bcrypt.genSalt(10);

        // Asegurar Usuario Agencia 2
        const passAgencia2 = await bcrypt.hash('agencia223', salt);
        await pool.request()
            .input('Email', sql.NVarChar, 'agencia2@test.com')
            .input('Pass', sql.NVarChar, passAgencia2)
            .query(`
                IF NOT EXISTS (SELECT 1 FROM Users WHERE Email = @Email)
                INSERT INTO Users (Email, Password, Role, AgencyId, IsEmailVerified, CreatedAt) 
                VALUES (@Email, @Pass, 'ADMIN', 2, 1, GETDATE())
                ELSE
                UPDATE Users SET Password = @Pass, AgencyId = 2 WHERE Email = @Email
            `);

        console.log("✅ Usuario agencia2@test.com asegurado.");
        process.exit();
    } catch (e) {
        console.error("Error:", e.message);
        process.exit();
    }
}
run();
