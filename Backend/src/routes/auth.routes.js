const express = require('express');
const router = express.Router();
const passport = require('../auth/googleAuth.js');
const {
  login,
  googleCallback,
  getCurrentUser,
  logout
} = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware.js');

// Login local con email y contraseña
router.post('/login', login);

// 1. Inicia el login con Google
router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['email', 'profile'],
    prompt: 'select_account'
  })
);

// 2. Recibe la respuesta de Google y ejecuta nuestro controlador
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: '/api/auth/google/failure'
  }),
  googleCallback
);

// 3. Ruta simple por si falla la autenticación de Google
router.get('/google/failure', (req, res) => {
  return res.status(401).json({ error: 'Falló la autenticación con Google' });
});

// 4. Comprueba el usuario autenticado mediante la cookie JWT
router.get('/me', authMiddleware, getCurrentUser);

// 5. Cierra sesión y limpia cookies
router.post('/logout', logout);

module.exports = router;