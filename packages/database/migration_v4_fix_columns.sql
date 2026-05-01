-- ZarateAutos: Migración V4 - Soporte para Datos Técnicos Completos
USE ZarateAutos;
GO

-- Añadir columnas faltantes a la tabla Vehicles
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'Mileage')
    ALTER TABLE Vehicles ADD Mileage INT NOT NULL DEFAULT 0;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'Description')
    ALTER TABLE Vehicles ADD Description NVARCHAR(MAX) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'VehicleType')
    ALTER TABLE Vehicles ADD VehicleType NVARCHAR(50) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'Transmission')
    ALTER TABLE Vehicles ADD Transmission NVARCHAR(50) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'FuelType')
    ALTER TABLE Vehicles ADD FuelType NVARCHAR(50) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'PurchasePrice')
    ALTER TABLE Vehicles ADD PurchasePrice DECIMAL(18,2) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'Condition')
    ALTER TABLE Vehicles ADD Condition NVARCHAR(20) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'ShareCount')
    ALTER TABLE Vehicles ADD ShareCount INT NOT NULL DEFAULT 0;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'PdfDownloads')
    ALTER TABLE Vehicles ADD PdfDownloads INT NOT NULL DEFAULT 0;

PRINT '✅ Tabla Vehicles actualizada con soporte para datos técnicos y métricas.';
GO
