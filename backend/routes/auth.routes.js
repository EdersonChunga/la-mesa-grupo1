
const express = require('express');

const router = express.Router();

const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Registro
router.post('/register', authController.register);

// Login
router.post('/login', authController.login);

// Perfil protegido
router.get('/profile', authMiddleware, authController.profile);

module.exports = router;
