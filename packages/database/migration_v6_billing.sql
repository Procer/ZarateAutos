-- ZarateAutos: Migración V6.1 - Sistema de Facturación Segura
-- Ejecutar en base de datos ZarateAutos

USE ZarateAutos;
GO

-- 1. Añadir columnas individualmente si no existen
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'SubscriptionStatus')
    ALTER TABLE Agencies ADD SubscriptionStatus NVARCHAR(20) DEFAULT 'ACTIVE';

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'LastPaymentDate')
    ALTER TABLE Agencies ADD LastPaymentDate DATETIME NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'NextBillingDate')
    ALTER TABLE Agencies ADD NextBillingDate DATETIME NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'MercadoPagoCustomerId')
    ALTER TABLE Agencies ADD MercadoPagoCustomerId NVARCHAR(100) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'ContactPhone')
    ALTER TABLE Agencies ADD ContactPhone NVARCHAR(50) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'Location')
    ALTER TABLE Agencies ADD Location NVARCHAR(255) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'LogoUrl')
    ALTER TABLE Agencies ADD LogoUrl NVARCHAR(500) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'BrandColorPrimary')
    ALTER TABLE Agencies ADD BrandColorPrimary NVARCHAR(7) DEFAULT '#F85149';

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'BrandColorSecondary')
    ALTER TABLE Agencies ADD BrandColorSecondary NVARCHAR(7) DEFAULT '#ffffff';

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = N'AboutText')
    ALTER TABLE Agencies ADD AboutText NVARCHAR(MAX) NULL;
GO

-- 2. Tabla de Pagos para Auditoría
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Payments]') AND type in (N'U'))
BEGIN
    CREATE TABLE Payments (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        AgencyId INT FOREIGN KEY REFERENCES Agencies(Id),
        MercadoPagoPaymentId NVARCHAR(100),
        Amount DECIMAL(18,2) NOT NULL,
        Currency NVARCHAR(10) DEFAULT 'ARS',
        Status NVARCHAR(20), -- APPROVED, REJECTED, PENDING
        PlanSelected NVARCHAR(50),
        SlotsPurchased INT,
        PaymentDate DATETIME DEFAULT GETDATE()
    );
END
GO

PRINT 'Migración ZarateAutos V6.1 (Facturación Segura) completada.';
GO
