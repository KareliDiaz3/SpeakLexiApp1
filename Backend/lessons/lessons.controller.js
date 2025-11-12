// backend/lessons/lessons.controller.js
const pool = require('../db');

async function listAll(req, res) {
  try {
    const language = req.query.language;
    let q = 'SELECT id, title, description, level FROM lessons';
    const params = [];
    if (language) { q += ' WHERE language = ?'; params.push(language); }
    const [rows] = await pool.query(q, params);
    res.json(rows);
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Server error' });
  }
}

async function getOne(req, res) {
  try {
    const id = req.params.id;
    const [rows] = await pool.query('SELECT * FROM lessons WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Lesson not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Server error' });
  }
}

async function getProgress(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const [rows] = await pool.query(
      'SELECT completed, score, attempts FROM progress WHERE user_id = ? AND lesson_id = ?',
      [userId, id]
    );
    if (rows.length === 0) {
      return res.json({ completed: false, score: 0, attempts: 0 });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function complete(req, res) {
  try {
    const { lessonId, score } = req.body;
    const userId = req.user.userId;
    if (!lessonId) return res.status(400).json({ error: 'Falta lessonId' });

    // insert or update progress
    await pool.query(
      `INSERT INTO progress (user_id, lesson_id, completed, score, attempts, updated_at)
       VALUES (?, ?, 1, ?, 1, NOW())
       ON DUPLICATE KEY UPDATE completed=1, score = GREATEST(IFNULL(score,0), VALUES(score)), attempts = attempts + 1, updated_at = NOW()`,
      [userId, lessonId, score || 0]
    );

    // Calcular recompensas
    const pointsEarned = Math.round((score || 0) / 10); // 1 punto por cada 10% de score
    const heartsEarned = score >= 70 ? 1 : 0; // 1 corazón si pasas con 70%+
    
    // Actualizar puntos y corazones
    await pool.query(
      'UPDATE users SET points = points + ?, hearts = LEAST(hearts + ?, 5) WHERE id = ?',
      [pointsEarned, heartsEarned, userId]
    );
    
    // Actualizar racha
    const today = new Date().toISOString().split('T')[0];
    const [user] = await pool.query('SELECT last_streak_date, streak FROM users WHERE id = ?', [userId]);
    const lastDate = user[0]?.last_streak_date;
    let newStreak = user[0]?.streak || 0;
    
    if (lastDate === today) {
      // Ya completó hoy, no aumentar racha
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      
      if (lastDate === yesterdayStr) {
        // Continuar racha
        newStreak += 1;
      } else if (!lastDate || lastDate < yesterdayStr) {
        // Nueva racha
        newStreak = 1;
      }
      
      await pool.query(
        'UPDATE users SET streak = ?, last_streak_date = ? WHERE id = ?',
        [newStreak, today, userId]
      );
    }
    
    // Obtener datos actualizados
    const [updatedUser] = await pool.query('SELECT points, hearts, streak FROM users WHERE id = ?', [userId]);
    
    res.json({ 
      message: 'Progreso registrado',
      rewards: {
        points: pointsEarned,
        hearts: heartsEarned,
        streak: newStreak
      },
      stats: {
        total_points: updatedUser[0].points,
        total_hearts: updatedUser[0].hearts,
        current_streak: updatedUser[0].streak
      }
    });
  } catch (err) {
    console.error(err); res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { listAll, getOne, getProgress, complete };
