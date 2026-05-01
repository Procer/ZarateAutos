-- ZarateAutos: Migración V7 - Panel Super Administrador
-- Ejecutar en base de datos ZarateAutos

USE ZarateAutos;
GO

-- 1. Crear tabla de Configuración Global (Precios)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[SystemSettings]') AND type in (N'U'))
BEGIN
    CREATE TABLE SystemSettings (
        [Key] NVARCHAR(50) PRIMARY KEY,
        [Value] NVARCHAR(MAX) NOT NULL,
        [Description] NVARCHAR(255),
        [LastUpdated] DATETIME DEFAULT GETDATE()
    );

    -- Insertar Precios Iniciales (JSON para flexibilidad)
    INSERT INTO SystemSettings ([Key], [Value], [Description]) 
    VALUES ('PRICING_TIERS', 
    '[{"min":1, "max":5, "price":1000}, {"min":6, "max":15, "price":800}, {"min":16, "max":30, "price":700}, {"min":31, "max":999, "price":600}]', 
    'Rangos de precios por cantidad de publicaciones');
END
GO

-- 2. Asegurar que exista el rol SUPERADMIN en la lógica
-- (El código lo manejará, pero aquí podemos preparar un usuario de prueba)
IF EXISTS (SELECT * FROM Users WHERE Email = 'admin@zarateautos.com')
BEGIN
    UPDATE Users SET Role = 'SUPERADMIN' WHERE Email = 'admin@zarateautos.com';
END
GO

PRINT 'Migración ZarateAutos V7 (SuperAdmin) completada.';
GO
