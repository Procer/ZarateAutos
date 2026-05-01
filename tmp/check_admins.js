const { poolPromise, sql } = require('../src/models/db');

async function checkAdmin() {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query("SELECT Email, Password, Role FROM Users");
        console.log(JSON.stringify(result.recordset, null, 2));
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkAdmin();
