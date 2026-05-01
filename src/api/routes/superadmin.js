const express = require('express');
const router = express.Router();
const SuperAdminController = require('../controllers/superadmin-controller');
const authenticateJWT = require('../middlewares/auth');

// PROTECCIÓN TOTAL: Solo usuarios con rol SUPERADMIN
router.use(authenticateJWT(['SUPERADMIN']));

// Rutas Maestras
router.get('/global-stats', SuperAdminController.getGlobalStats);

// Publicidades
router.get('/advertisements', SuperAdminController.getAdvertisements);
router.post('/advertisements', SuperAdminController.createAdvertisement);
router.get('/advertisements/settings', SuperAdminController.getAdFrequency);
router.post('/advertisements/settings', SuperAdminController.updateAdFrequency);
router.put('/advertisements/:id', SuperAdminController.editAdvertisement);
router.put('/advertisements/:id/renew', SuperAdminController.renewAdvertisement);
router.put('/advertisements/:id/toggle', SuperAdminController.toggleAdvertisement);
router.delete('/advertisements/:id', SuperAdminController.deleteAdvertisement);

router.get('/pricing', SuperAdminController.getSettings);
router.put('/pricing', SuperAdminController.updatePricing);
router.get('/agencies', SuperAdminController.getAllAgencies);
router.get('/users', SuperAdminController.getAllUsers);
router.post('/assign-slots', SuperAdminController.updateAgencySlots);
router.post('/create-user', SuperAdminController.createInternalUser);

module.exports = router;
