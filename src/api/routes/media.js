const express = require('express');
const router = express.Router();
const MediaController = require('../controllers/media-controller');

// Subir y optimizar imagen (WebP)
router.post('/upload/:vehicleId', MediaController.uploadImage);

// Generar o recuperar QR Code Base64
router.get('/qr/:vehicleId', MediaController.generateQr);

// Generar PDF al vuelo
router.get('/pdf/:vehicleId', MediaController.generatePdf);

module.exports = router;
