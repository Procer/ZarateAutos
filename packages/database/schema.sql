-- ZarateAutos: SQL Server Schema (SOP 04)
-- Ejecutar en base de datos ZarateAutos

CREATE DATABASE ZarateAutos;
GO
USE ZarateAutos;
GO

-- Agencias (SOP 01/02)
CREATE TABLE Agencies (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    SubscriptionId NVARCHAR(100), -- ID de Mercado Pago
    [Plan] NVARCHAR(50) DEFAULT 'BRONZE',
    MaxSlots INT DEFAULT 10,
    CreatedAt DATETIME DEFAULT GETDATE()
);

-- Vehículos (Inmutabilidad SOP 01/02)
CREATE TABLE Vehicles (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Uuid UNIQUEIDENTIFIER DEFAULT NEWID(),
    Vin NVARCHAR(17) UNIQUE NOT NULL,
    AgencyId INT FOREIGN KEY REFERENCES Agencies(Id),
    Make NVARCHAR(50) NOT NULL,
    Model NVARCHAR(50) NOT NULL,
    [Year] INT NOT NULL,
    Status NVARCHAR(50) DEFAULT 'DRAFT', -- DRAFT, PENDING_AUDIT, AUDIT_REJECTED, PUBLISHED_EDITABLE, EXPIRED, ARCHIVED
    RejectionCode NVARCHAR(200),
    ImagesPurged BIT DEFAULT 0,
    CreatedAt DATETIME DEFAULT GETDATE(),
    UpdatedAt DATETIME DEFAULT GETDATE()
);

-- Historial de Precios (SSOT Append-Only SOP 04)
CREATE TABLE PriceHistory (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    VehicleId INT FOREIGN KEY REFERENCES Vehicles(Id) ON DELETE CASCADE,
    Value DECIMAL(18,2) NOT NULL,
    Currency NVARCHAR(10) DEFAULT 'USD',
    Reason NVARCHAR(200),
    Timestamp DATETIME DEFAULT GETDATE()
);

-- Generar Data Inicial
INSERT INTO Agencies (Name, [Plan], MaxSlots) VALUES ('Zárate Premium Cars', 'GOLD', 100);
