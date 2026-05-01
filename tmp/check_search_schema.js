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
        const result = await sql.query("SELECT COLUMN_NAME, COLUMN_DEFAULT, DATA_TYPE FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'SearchLogs'");
        console.log(JSON.stringify(result.recordset, null, 2));
        await sql.close();
    } catch (err) {
        console.error(err);
    }
}

check();
