const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const AuthController = require('../controllers/auth-controller');

// Configuración de Google
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'dummy_id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'dummy_secret',
    callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:3000/api/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
        const user = await AuthController.handleSocialAuth(profile, 'google');
        return done(null, user);
    } catch (err) {
        return done(err, null);
    }
  }
));

// Configuración de Facebook
passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID || 'dummy_id',
    clientSecret: process.env.FACEBOOK_APP_SECRET || 'dummy_secret',
    callbackURL: process.env.FACEBOOK_CALLBACK_URL || "http://localhost:3000/api/auth/facebook/callback",
    profileFields: ['id', 'displayName', 'photos', 'email']
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
        const user = await AuthController.handleSocialAuth(profile, 'facebook');
        return done(null, user);
    } catch (err) {
        return done(err, null);
    }
  }
));

// Necesario aunque no usemos sesiones de Passport (usamos JWT)
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

module.exports = passport;
