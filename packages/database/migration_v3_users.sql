-- ZarateAutos: Migración V3 - Usuarios y Roles
-- Ejecutar en base de datos ZarateAutos

USE ZarateAutos;
GO

-- 1. Crear tabla de Usuarios
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Users]') AND type in (N'U'))
BEGIN
    CREATE TABLE Users (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        Email NVARCHAR(100) UNIQUE NOT NULL,
        Password NVARCHAR(100) NOT NULL, -- Por ahora texto plano según solicitud de seed
        Role NVARCHAR(20) NOT NULL DEFAULT 'AGENCY', -- AGENCY, PARTICULAR, ADMIN
        AgencyId INT NULL FOREIGN KEY REFERENCES Agencies(Id),
        CreatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- 2. Asegurar que la agencia principal existe
IF NOT EXISTS (SELECT * FROM Agencies WHERE Name = 'Zárate Premium Cars')
BEGIN
    INSERT INTO Agencies (Name, [Plan], MaxSlots) VALUES ('Zárate Premium Cars', 'GOLD', 100);
END
GO

-- 3. Crear una nueva agencia para el segundo usuario
IF NOT EXISTS (SELECT * FROM Agencies WHERE Name = 'AutoBoutique San Isidro')
BEGIN
    INSERT INTO Agencies (Name, [Plan], MaxSlots, AboutText, Location) 
    VALUES ('AutoBoutique San Isidro', 'BRONZE', 10, 'Showroom de autos seleccionados en Zona Norte.', 'San Isidro, Buenos Aires');
END
GO

-- 4. Insertar Usuarios
-- Usuario Agencia 1 (Zárate Autos)
IF NOT EXISTS (SELECT * FROM Users WHERE Email = 'admin@zarateautos.com')
BEGIN
    DECLARE @AgencyId1 INT;
    SELECT @AgencyId1 = Id FROM Agencies WHERE Name = 'Zárate Premium Cars';
    INSERT INTO Users (Email, Password, Role, AgencyId) VALUES ('admin@zarateautos.com', 'Zarate2024!', 'AGENCY', @AgencyId1);
END
GO

-- Usuario Agencia 2 (AutoBoutique)
IF NOT EXISTS (SELECT * FROM Users WHERE Email = 'ventas@autoboutique.com')
BEGIN
    DECLARE @AgencyId2 INT;
    SELECT @AgencyId2 = Id FROM Agencies WHERE Name = 'AutoBoutique San Isidro';
    INSERT INTO Users (Email, Password, Role, AgencyId) VALUES ('ventas@autoboutique.com', 'Boutique2024!', 'AGENCY', @AgencyId2);
END
GO

-- Usuario Particular
IF NOT EXISTS (SELECT * FROM Users WHERE Email = 'carlos.particular@email.com')
BEGIN
    INSERT INTO Users (Email, Password, Role, AgencyId) VALUES ('carlos.particular@email.com', 'Carlos1234!', 'PARTICULAR', NULL);
END
GO

PRINT 'Migración ZarateAutos V3 (Usuarios) completada exitosamente.';
GO
