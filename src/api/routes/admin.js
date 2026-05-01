const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/admin-controller');
const authenticateJWT = require('../middlewares/auth');

// 1. Ruta Pública
router.post('/login', AdminController.login);

// 2. Rutas Protegidas (Requieren Token)
router.use(authenticateJWT(['ADMIN', 'SUPERADMIN']));

// Ruta exclusiva para el inventario del Dashboard
router.get('/inventory', AdminController.getDashboardInventory);

// Estadísticas de Mercado (Búsquedas)
router.get('/search-stats', AdminController.getSearchStats);

// Perfil de Agencia
router.get('/agency/:id', AdminController.getAgencyProfile);
router.put('/agency/:id', AdminController.updateAgencyProfile);

module.exports = router;
