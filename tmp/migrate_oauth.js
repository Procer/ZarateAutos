const { poolPromise, sql } = require('../src/models/db');
require('dotenv').config();

async function migrateOAuth() {
    try {
        const pool = await poolPromise;
        console.log("Migrating Users table for OAuth support...");

        await pool.request().query("ALTER TABLE Users ADD GoogleId NVARCHAR(255) NULL");
        console.log("Added GoogleId column.");

        await pool.request().query("ALTER TABLE Users ADD FacebookId NVARCHAR(255) NULL");
        console.log("Added FacebookId column.");

        await pool.request().query("ALTER TABLE Users ADD AvatarUrl NVARCHAR(1000) NULL");
        console.log("Added AvatarUrl column.");

        console.log("Migration completed successfully.");
        process.exit(0);
    } catch (err) {
        if (err.message.includes('already exists')) {
            console.log("Note: One or more columns already exist. Continuing...");
            process.exit(0);
        } else {
            console.error("Migration failed:", err.message);
            process.exit(1);
        }
    }
}

migrateOAuth();
