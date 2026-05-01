-- ZarateAutos: Migración V5 - Autenticación Triple (Email, Google, Facebook)
-- Ejecutar en base de datos ZarateAutos

USE ZarateAutos;
GO

-- 1. Añadir nuevas columnas a la tabla Users
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[Users]') AND name = N'GoogleId')
BEGIN
    ALTER TABLE Users ADD 
        GoogleId NVARCHAR(100) NULL,
        FacebookId NVARCHAR(100) NULL,
        AvatarUrl NVARCHAR(255) NULL,
        IsEmailVerified BIT DEFAULT 0;
END
GO

-- 2. Modificar la columna Password para permitir nulos (necesario para usuarios de Google/FB)
-- Y asegurar que tenga longitud suficiente para hashes (bcrypt usa ~60 caracteres)
ALTER TABLE Users ALTER COLUMN Password NVARCHAR(255) NULL;
GO

-- 3. Crear índices para búsquedas rápidas por IDs sociales
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Users_GoogleId')
    CREATE INDEX IX_Users_GoogleId ON Users(GoogleId) WHERE GoogleId IS NOT NULL;

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'IX_Users_FacebookId')
    CREATE INDEX IX_Users_FacebookId ON Users(FacebookId) WHERE FacebookId IS NOT NULL;
GO

PRINT 'Migración ZarateAutos V5 (Autenticación) preparada.';
GO
