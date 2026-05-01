const { poolPromise, sql } = require('../src/models/db');

async function migrate() {
    try {
        const pool = await poolPromise;
        console.log("🚀 Starting database migration for Subscription System...");

        // 1. Alter Agencies table
        console.log("Updating Agencies table...");
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Agencies' AND COLUMN_NAME = 'SubscriptionStatus')
                ALTER TABLE Agencies ADD SubscriptionStatus NVARCHAR(50) DEFAULT 'INACTIVE';
            
            IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Agencies' AND COLUMN_NAME = 'LastPaymentDate')
                ALTER TABLE Agencies ADD LastPaymentDate DATETIME;
            
            IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Agencies' AND COLUMN_NAME = 'NextBillingDate')
                ALTER TABLE Agencies ADD NextBillingDate DATETIME;
            
            IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'Agencies' AND COLUMN_NAME = 'CurrentPlanId')
                ALTER TABLE Agencies ADD CurrentPlanId NVARCHAR(50);
        `);

        // 2. Create Payments table
        console.log("Creating Payments table...");
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'Payments')
            BEGIN
                CREATE TABLE Payments (
                    Id INT IDENTITY(1,1) PRIMARY KEY,
                    AgencyId INT NOT NULL,
                    MercadoPagoPaymentId NVARCHAR(100),
                    Amount DECIMAL(18,2),
                    Status NVARCHAR(50),
                    PlanId NVARCHAR(50),
                    SlotsPurchased INT,
                    CreatedAt DATETIME DEFAULT GETDATE()
                );
            END
        `);

        // 3. Initialize default values for existing agencies (100 slots for legacy ones as safety)
        console.log("Initializing existing data...");
        await pool.request().query(`
            UPDATE Agencies SET MaxSlots = 100, SubscriptionStatus = 'ACTIVE' WHERE MaxSlots IS NULL;
        `);

        console.log("✅ Migration completed successfully.");
        process.exit(0);
    } catch (err) {
        console.error("❌ Migration failed:", err.message);
        process.exit(1);
    }
}

migrate();
