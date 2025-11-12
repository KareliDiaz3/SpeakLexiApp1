// backend/maintenance/maintenance.routes.js
const express = require('express');
const router = express.Router();
const pool = require('./../db');
const { authenticate, authorize } = require('./../middleware/auth.middleware');

// Crear reporte
router.post('/create-report', authenticate, async (req, res) => {
  try {
    const { type, description } = req.body;
    const userId = req.user.userId;
    
    if (!type || !description) {
      return res.status(400).json({ error: 'Faltan campos requeridos' });
    }
    
    await pool.query(
      'INSERT INTO reports (user_id, type, description, status, created_at) VALUES (?, ?, ?, ?, NOW())',
      [userId, type, description, 'pending']
    );
    
    res.json({ message: 'Reporte creado correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al crear reporte' });
  }
});

// Listar reportes (solo maintenance y admin)
router.get('/reports', authenticate, authorize(['maintenance', 'admin']), async (req, res) => {
  try {
    const { status, limit = 100 } = req.query;
    
    let query = `
      SELECT r.*, u.name, u.email
      FROM reports r
      LEFT JOIN users u ON r.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    
    if (status) {
      query += ' AND r.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY r.created_at DESC LIMIT ?';
    params.push(parseInt(limit));
    
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener reportes' });
  }
});

// Resolver reporte
router.put('/reports/:id/resolve', authenticate, authorize(['maintenance', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'resolved' o 'dismissed'
    
    if (!['resolved', 'dismissed'].includes(action)) {
      return res.status(400).json({ error: 'Acción inválida' });
    }
    
    await pool.query(
      'UPDATE reports SET status = ?, resolved_at = NOW() WHERE id = ?',
      [action, id]
    );
    
    res.json({ message: `Reporte ${action === 'resolved' ? 'resuelto' : 'descartado'}` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar reporte' });
  }
});

// Programar tarea de mantenimiento
router.post('/tasks', authenticate, authorize(['maintenance', 'admin']), async (req, res) => {
  try {
    const { title, description, scheduled_date } = req.body;
    const created_by = req.user.userId;
    
    if (!title || !scheduled_date) {
      return res.status(400).json({ error: 'Título y fecha requeridos' });
    }
    
    await pool.query(
      'INSERT INTO maintenance_tasks (title, description, scheduled_date, created_by, status) VALUES (?, ?, ?, ?, ?)',
      [title, description, scheduled_date, created_by, 'scheduled']
    );
    
    res.json({ message: 'Tarea programada correctamente' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al programar tarea' });
  }
});

// Listar tareas de mantenimiento
router.get('/tasks', authenticate, authorize(['maintenance', 'admin']), async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = `
      SELECT mt.*, u.name as created_by_name
      FROM maintenance_tasks mt
      LEFT JOIN users u ON mt.created_by = u.id
      WHERE 1=1
    `;
    const params = [];
    
    if (status) {
      query += ' AND mt.status = ?';
      params.push(status);
    }
    
    query += ' ORDER BY mt.scheduled_date ASC';
    
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener tareas' });
  }
});

// Actualizar estado de tarea
router.put('/tasks/:id', authenticate, authorize(['maintenance', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['scheduled', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }
    
    const updateData = { status };
    if (status === 'completed') {
      updateData.completed_at = new Date();
    }
    
    await pool.query(
      'UPDATE maintenance_tasks SET status = ?, completed_at = ? WHERE id = ?',
      [status, updateData.completed_at || null, id]
    );
    
    res.json({ message: 'Tarea actualizada' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al actualizar tarea' });
  }
});

// Estadísticas del sistema
router.get('/stats', authenticate, authorize(['maintenance', 'admin']), async (req, res) => {
  try {
    const [userStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN verified = 1 THEN 1 ELSE 0 END) as verified_users,
        SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END) as students,
        SUM(CASE WHEN role = 'teacher' THEN 1 ELSE 0 END) as teachers
      FROM users
    `);
    
    const [lessonStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_lessons,
        COUNT(DISTINCT language) as languages_count
      FROM lessons
    `);
    
    const [progressStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_completions,
        AVG(score) as avg_score,
        SUM(score) as total_points
      FROM progress
      WHERE completed = 1
    `);
    
    const [reportStats] = await pool.query(`
      SELECT 
        COUNT(*) as total_reports,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_reports
      FROM reports
    `);
    
    res.json({
      users: userStats[0],
      lessons: lessonStats[0],
      progress: progressStats[0],
      reports: reportStats[0]
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

module.exports = router;

