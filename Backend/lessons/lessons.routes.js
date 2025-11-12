// backend/lessons/lessons.routes.js
const express = require('express');
const router = express.Router();
const ctrl = require('./lessons.controller');
const { authenticate } = require('../middleware/auth.middleware');

router.get('/', ctrl.listAll);                      // /api/lessons?language=english
router.get('/:id', ctrl.getOne);                    // /api/lessons/1
router.get('/:id/progress', authenticate, ctrl.getProgress); // /api/lessons/1/progress
router.post('/complete', authenticate, ctrl.complete); // JWT required

module.exports = router;

