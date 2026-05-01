-- Mejora de Trazabilidad ZarateAutos
USE ZarateAutos;
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID(N'[dbo].[InteractionLogs]') AND name = 'IpAddress')
BEGIN
    ALTER TABLE InteractionLogs ADD IpAddress NVARCHAR(50) NULL;
END
GO

PRINT 'Tabla InteractionLogs optimizada para métricas detalladas.';
GO
