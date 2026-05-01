const express = require('express');
const router = express.Router();
const PublicController = require('../controllers/public-controller');

// Obtener inventario público
router.get('/inventory', PublicController.getInventory);

// Obtener publicidades
router.get('/advertisements', PublicController.getAdvertisements);

// Perfil de Agencia para Micrositio
router.get('/agency/:id', PublicController.getAgencyProfile);

// Detalle del vehículo (y contabilizar View)
router.get('/vehicle/:id', PublicController.getVehicle);

// Tracking unificado de interacciones
router.post('/vehicle/:id/track/:type', PublicController.trackGeneric);
router.post('/track/:type', PublicController.trackGeneric);

// Tracking de Búsquedas y Filtros
router.post('/track-search', PublicController.trackSearch);

// Tendencias de Búsqueda (Público)
router.get('/search-trends', PublicController.getSearchTrends);
router.get('/temporal-stats', PublicController.getTemporalStats);

// Generar Ficha Técnica PDF
router.get('/vehicle/:id/pdf', PublicController.generatePDF);

// Endpoint de prueba para diagnosticar el modal
router.get('/testvehicle/:id', PublicController.getVehicle);

module.exports = router;
