const sql = require('mssql');
const config = {
    user: 'sa',
    password: 'ZarateAutos2026!',
    server: 'localhost',
    database: 'ZarateAutos',
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

async function check() {
    try {
        await sql.connect(config);
        const result = await sql.query("SELECT TOP 10 * FROM SearchLogs ORDER BY Timestamp DESC");
        console.log(JSON.stringify(result.recordset, null, 2));
        await sql.close();
    } catch (err) {
        console.error(err);
    }
}

check();
