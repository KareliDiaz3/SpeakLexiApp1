// backend/admin/admin.routes.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticate, authorize } = require('../middleware/auth.middleware');

router.post('/create-lesson', authenticate, authorize(['admin','teacher']), async (req, res) => {
  try {
    const { title, description, content, level, language } = req.body;
    const created_by = req.user.userId;
    await pool.query('INSERT INTO lessons (title, description, content, level, language, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())',
      [title, description, JSON.stringify(content || {}), level || 'A1', language || 'english', created_by]);
    res.json({ message: 'Lección creada' });
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Error al crear lección' });
  }
});

module.exports = router;

