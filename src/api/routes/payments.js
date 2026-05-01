const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/payment-controller');

// Crear preferencia de Mercado Pago
router.post('/create-preference', PaymentController.createPreference);

// Webhook para recibir notificaciones de pago (Permitir GET para pruebas locales)
router.all('/webhook', PaymentController.webhook);

module.exports = router;
