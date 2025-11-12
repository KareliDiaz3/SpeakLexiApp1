// backend/leaderboard.routes.js
const express = require('express');
const router = express.Router();
const pool = require('./db');
const { authenticate } = require('./middleware/auth.middleware');

// Obtener leaderboard global
router.get('/', authenticate, async (req, res) => {
  try {
    const { language, limit = 50 } = req.query;
    
    let query = `
      SELECT 
        u.id,
        u.name,
        u.lastname,
        u.email,
        COALESCE(SUM(p.score), 0) as total_score,
        COUNT(DISTINCT p.lesson_id) as lessons_completed,
        MAX(p.updated_at) as last_activity
      FROM users u
      LEFT JOIN progress p ON u.id = p.user_id AND p.completed = 1
      WHERE u.role = 'student' AND u.verified = 1
    `;
    
    const params = [];
    if (language) {
      query += ` AND EXISTS (
        SELECT 1 FROM progress p2 
        JOIN lessons l ON p2.lesson_id = l.id 
        WHERE p2.user_id = u.id AND l.language = ?
      )`;
      params.push(language);
    }
    
    query += `
      GROUP BY u.id, u.name, u.lastname, u.email
      ORDER BY total_score DESC, lessons_completed DESC
      LIMIT ?
    `;
    params.push(parseInt(limit));
    
    const [rows] = await pool.query(query, params);
    
    // Agregar jugadores ficticios si hay menos de 10
    const fakePlayers = [
      { name: 'María', lastname: 'González', total_score: 2450, lessons_completed: 18 },
      { name: 'Carlos', lastname: 'Rodríguez', total_score: 2200, lessons_completed: 16 },
      { name: 'Ana', lastname: 'Martínez', total_score: 1980, lessons_completed: 14 },
      { name: 'Luis', lastname: 'Fernández', total_score: 1850, lessons_completed: 13 },
      { name: 'Sofía', lastname: 'López', total_score: 1720, lessons_completed: 12 },
      { name: 'Diego', lastname: 'Sánchez', total_score: 1650, lessons_completed: 11 },
      { name: 'Laura', lastname: 'Pérez', total_score: 1520, lessons_completed: 10 },
      { name: 'Javier', lastname: 'García', total_score: 1380, lessons_completed: 9 },
      { name: 'Carmen', lastname: 'Torres', total_score: 1250, lessons_completed: 8 },
      { name: 'Pedro', lastname: 'Ramírez', total_score: 1120, lessons_completed: 7 }
    ];
    
    // Combinar jugadores reales con ficticios
    const allPlayers = [...rows];
    fakePlayers.forEach((fake, idx) => {
      // Solo agregar si no hay suficientes jugadores reales
      if (allPlayers.length < 10) {
        allPlayers.push({
          id: `fake_${idx}`,
          name: fake.name,
          lastname: fake.lastname,
          email: null,
          total_score: fake.total_score,
          lessons_completed: fake.lessons_completed,
          last_activity: new Date()
        });
      }
    });
    
    // Ordenar por puntuación
    allPlayers.sort((a, b) => b.total_score - a.total_score);
    
    // Limitar a 10
    res.json(allPlayers.slice(0, 10));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener leaderboard' });
  }
});

// Obtener posición del usuario actual
router.get('/my-position', authenticate, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const [userScore] = await pool.query(`
      SELECT COALESCE(SUM(score), 0) as total_score
      FROM progress
      WHERE user_id = ? AND completed = 1
    `, [userId]);
    
    const totalScore = userScore[0]?.total_score || 0;
    
    const [position] = await pool.query(`
      SELECT COUNT(*) + 1 as position
      FROM (
        SELECT user_id, COALESCE(SUM(score), 0) as total
        FROM progress
        WHERE completed = 1
        GROUP BY user_id
        HAVING total > ?
      ) as rankings
    `, [totalScore]);
    
    res.json({ 
      position: position[0]?.position || 0,
      total_score: totalScore 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener posición' });
  }
});

module.exports = router;


