const express = require('express');
const router = express.Router();
const passport = require('../middlewares/passport-config');
const AuthController = require('../controllers/auth-controller');

// 1. Rutas de Email/Password
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/onboarding', AuthController.onboarding);

// 2. Rutas de Google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: '/admin/login.html?error=auth_failed' }),
    (req, res) => {
        const token = AuthController.generateToken(req.user);
        // Redirigir al frontend con el token (el frontend debe capturarlo)
        res.redirect(`/admin/login.html?token=${token}`);
    }
);

// 3. Rutas de Facebook
router.get('/facebook', passport.authenticate('facebook', { scope: ['email'] }));

router.get('/facebook/callback',
    passport.authenticate('facebook', { session: false, failureRedirect: '/admin/login.html?error=auth_failed' }),
    (req, res) => {
        const token = AuthController.generateToken(req.user);
        res.redirect(`/admin/login.html?token=${token}`);
    }
);

module.exports = router;
