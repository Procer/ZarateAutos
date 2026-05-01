const { poolPromise, sql } = require('../src/models/db');
const bcrypt = require('bcryptjs');

async function createSuperAdmin() {
    const email = 'admin@zarateautos.com';
    const password = 'zarate_master_2026';

    try {
        const pool = await poolPromise;
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        await pool.request()
            .input('Email', sql.NVarChar, email)
            .input('Password', sql.NVarChar, passwordHash)
            .input('Role', sql.NVarChar, 'SUPERADMIN')
            .query(`
                IF NOT EXISTS (SELECT 1 FROM Users WHERE Email = @Email)
                BEGIN
                    INSERT INTO Users (Email, Password, Role) VALUES (@Email, @Password, @Role)
                    PRINT 'Super Admin created'
                END
                ELSE
                BEGIN
                    UPDATE Users SET Password = @Password, Role = @Role WHERE Email = @Email
                    PRINT 'Super Admin updated'
                END
            `);

        console.log(`✅ Super Admin listo:\nUser: ${email}\nPass: ${password}`);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

createSuperAdmin();
