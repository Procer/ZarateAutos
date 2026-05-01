/**
 * ZarateAutos: Clasificados de Alta Fidelidad
 * Backend - Main Entry Point
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { poolPromise } = require('./models/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

const passport = require('./api/middlewares/passport-config');
app.use(passport.initialize());

// 1. Routes (Prioridad sobre estáticos)
const publicRoutes = require('./api/routes/public');
const vehicleRoutes = require('./api/routes/vehicles');
const mediaRoutes = require('./api/routes/media');
const adminRoutes = require('./api/routes/admin');
const authRoutes = require('./api/routes/auth');
const paymentRoutes = require('./api/routes/payments');
const superadminRoutes = require('./api/routes/superadmin');

// 1.5 Workers (Tareas en segundo plano)
require('./workers/billing-worker');

app.use('/api/public', publicRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/superadmin', superadminRoutes);

// 2. Public Directory (Frontend)
app.use(express.static(path.join(__dirname, 'public-site')));
app.use('/uploads', express.static(path.join(__dirname, 'public-site', 'assets', 'uploads')));
app.use('/admin', express.static(path.join(__dirname, 'frontend')));

app.get('/api/health', (req, res) => {
    res.json({ status: "ZarateAutos API is active." });
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 ZarateAutos API running at http://localhost:${PORT}`);
    console.log(`📍 PDF Route: http://localhost:${PORT}/api/public/vehicle/:id/pdf`);
});
