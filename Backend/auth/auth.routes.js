// backend/auth/auth.routes.js
const express = require('express');
const router = express.Router();
const controller = require('./auth.controller');

const { authenticate } = require('../middleware/auth.middleware');

router.post('/register', controller.register);
router.post('/verify-code', controller.verifyCode);       // verificar código enviado por correo
router.post('/login', controller.login);                 // login con email+password
router.post('/request-reset', controller.requestReset); // enviar link/token para reset
router.post('/reset-password', controller.resetPassword);
router.post('/set-level', authenticate, controller.setLevel);
router.get('/profile', authenticate, controller.getProfile);
router.post('/change-language', authenticate, controller.changeLanguage);
router.post('/delete-account', authenticate, controller.deleteAccount);

module.exports = router;

