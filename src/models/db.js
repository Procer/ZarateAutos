const sql = require('mssql');
require('dotenv').config({ override: true });

const dbConfig = {
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASS || 'YourStrongPassword!123',
    server: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'ZarateAutos',
    port: parseInt(process.env.DB_PORT) || 1433,
    options: {
        encrypt: true,
        trustServerCertificate: true
    }
};

const poolPromise = (async () => {
    const maxRetries = 5;
    const retryDelay = 3000; // 3 seconds

    for (let i = 0; i < maxRetries; i++) {
        try {
            const pool = await new sql.ConnectionPool(dbConfig).connect();
            console.log('✅ Connected to SQL Server (DB Module)');
            return pool;
        } catch (err) {
            console.error(`❌ Database Connection Failed (Attempt ${i + 1}/${maxRetries}):`, err.message);
            if (i === maxRetries - 1) {
                console.error('CRITICAL: Could not establish database connection after multiple attempts.');
                throw err;
            }
            console.log(`Retrying in ${retryDelay / 1000}s...`);
            await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
    }
})();

module.exports = {
    sql,
    poolPromise
};
