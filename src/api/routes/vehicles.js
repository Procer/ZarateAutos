const express = require('express');
const router = express.Router();
const VehicleController = require('../controllers/vehicle-controller');
const immutabilityMiddleware = require('../middlewares/immutability');
const authenticateJWT = require('../middlewares/auth');

// Middleware de seguridad global para TODAS las rutas de este archivo
router.use(authenticateJWT(['ADMIN', 'SUPERADMIN']));

// Listar (Solo para debug o admin)
router.get('/', VehicleController.listVehicles);

// Crear
router.post('/', VehicleController.createVehicle);

// Editar Precio (Con regla inmutable!)
router.put('/:id/price', immutabilityMiddleware, VehicleController.updatePrice);
router.put('/:id/status', VehicleController.updateStatus);
router.post('/:id/track-microsite', VehicleController.trackMicrosite);
router.delete('/:id', VehicleController.deleteVehicle);

// Rutas de Ayuda para Formulario (Dinámicas)
router.get('/get-makes', VehicleController.getMakes);
router.get('/get-models/:make', VehicleController.getModelsByMake);

module.exports = router;
