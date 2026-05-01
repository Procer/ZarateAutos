const { poolPromise, sql } = require('../src/models/db');
require('dotenv').config();

async function checkAgenciesSchema() {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query("SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Agencies'");
        console.log("Columns in Agencies table:");
        result.recordset.forEach(row => console.log("- " + row.COLUMN_NAME));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkAgenciesSchema();
