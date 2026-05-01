-- ZarateAutos: Migración de BD para Soporte Full-Stack (Tracking, Multimedia, Perfil)
-- Ejecutar en base de datos ZarateAutos

USE ZarateAutos;
GO

-- 1. Añadir métricas a la tabla Vehicles
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'ViewsCount')
BEGIN
    ALTER TABLE Vehicles ADD ViewsCount INT NOT NULL DEFAULT 0;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'WhatsappClicks')
BEGIN
    ALTER TABLE Vehicles ADD WhatsappClicks INT NOT NULL DEFAULT 0;
END
GO

-- 2. Crear tabla para almacenar Múltiples Imágenes (Galería)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[VehicleImages]') AND type in (N'U'))
BEGIN
    CREATE TABLE VehicleImages (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        VehicleId INT NOT NULL FOREIGN KEY REFERENCES Vehicles(Id) ON DELETE CASCADE,
        ImageUrl NVARCHAR(500) NOT NULL,
        IsPrimary BIT NOT NULL DEFAULT 0,
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 3. Modo Perfil de Agencia Público (Añadir a Agencies)
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Agencies]') AND name = 'LogoUrl')
BEGIN
    ALTER TABLE Agencies ADD LogoUrl NVARCHAR(500) NULL;
    ALTER TABLE Agencies ADD ContactPhone NVARCHAR(50) NULL;
    ALTER TABLE Agencies ADD BrandColorPrimary NVARCHAR(20) DEFAULT '#0f1117';
    ALTER TABLE Agencies ADD BrandColorSecondary NVARCHAR(20) DEFAULT '#ff5f56';
    ALTER TABLE Agencies ADD AboutText NVARCHAR(MAX) NULL;
END
GO

-- 4. PDF y QR Tracking
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Vehicles]') AND name = 'QrCodeUrl')
BEGIN
    ALTER TABLE Vehicles ADD QrCodeUrl NVARCHAR(500) NULL;
    ALTER TABLE Vehicles ADD PdfUrl NVARCHAR(500) NULL;
END
GO

PRINT 'Migración ZarateAutos V2 (Full-Stack) completada exitosamente.';
GO
