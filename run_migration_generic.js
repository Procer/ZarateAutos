const fs = require('fs');
const path = require('path');
const { sql, poolPromise } = require('./src/models/db.js');

async function runMigration(fileName) {
    if (!fileName) {
        console.error('Debes proporcionar un nombre de archivo (ej: migration_v6_billing.sql)');
        process.exit(1);
    }

    try {
        console.log(`Iniciando Migración: ${fileName}...`);
        const pool = await poolPromise;
        const migrationPath = path.join(__dirname, 'packages/database', fileName);
        
        if (!fs.existsSync(migrationPath)) {
            console.error('No se encontró el archivo de migración en:', migrationPath);
            return;
        }

        const sqlContent = fs.readFileSync(migrationPath, 'utf-8');
        const batches = sqlContent.split(/\bGO\b/i);

        for (let batch of batches) {
            batch = batch.trim();
            if (batch.length > 0) {
                console.log('Ejecutando lote SQL...');
                await pool.request().query(batch);
            }
        }

        console.log(`✅ ${fileName} Completada con Éxito!`);
    } catch (err) {
        console.error('❌ Error ejecutando migración:', err);
    } finally {
        process.exit();
    }
}

const targetFile = process.argv[2];
runMigration(targetFile);
