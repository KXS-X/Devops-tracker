const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middlewares/auth');
const { validateBody } = require('../middlewares/validate');

// Inscription
router.post('/register', validateBody(['name', 'email', 'password']), authController.register);

// Connexion
router.post('/login', validateBody(['email', 'password']), authController.login);

// Obtenir son profil utilisateur connecté
router.get('/me', authenticateToken, authController.getMe);

// Mettre à jour son profil (nom, avatar, mot de passe)
router.put('/profile', authenticateToken, authController.updateProfile);

module.exports = router;
