// backend/auth/auth.controller.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { sendMail } = require('../mailer');
const { v4: uuidv4 } = require('uuid');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

async function register(req, res) {
  try {
    const { name, apellido_paterno, apellido_materno, edad, email, password, language } = req.body;
    
    // Validar campos requeridos
    if (!name || !name.trim()) return res.status(400).json({ error: 'El nombre es requerido.' });
    if (!apellido_paterno || !apellido_paterno.trim()) return res.status(400).json({ error: 'El apellido paterno es requerido.' });
    if (!apellido_materno || !apellido_materno.trim()) return res.status(400).json({ error: 'El apellido materno es requerido.' });
    if (!edad || parseInt(edad) < 13) return res.status(400).json({ error: 'La edad debe ser al menos 13 años.' });
    if (!email || !email.trim()) return res.status(400).json({ error: 'El correo electrónico es requerido.' });
    if (!password || password.length < 8) return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres.' });
    if (!language) return res.status(400).json({ error: 'Debes seleccionar un idioma.' });

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return res.status(400).json({ error: 'El formato del correo electrónico no es válido.' });

    // check existing
    const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (rows.length) return res.status(400).json({ error: 'Email ya registrado.' });

    // Hash de la contraseña
    const hash = await bcrypt.hash(password, 10);
    const lastname = `${apellido_paterno} ${apellido_materno}`.trim();
    
    // Verificar qué columnas existen en la tabla
    let userId;
    try {
      // Intentar verificar si las columnas nuevas existen
      const [columns] = await pool.query(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS 
         WHERE TABLE_SCHEMA = DATABASE() 
         AND TABLE_NAME = 'users' 
         AND COLUMN_NAME IN ('apellido_paterno', 'apellido_materno', 'edad')`
      );
      
      const hasNewColumns = columns.length === 3;
      
      if (hasNewColumns) {
        // Insertar con todas las columnas
        const [result] = await pool.query(
          'INSERT INTO users (name, lastname, apellido_paterno, apellido_materno, edad, email, password, role, lenguaje, verified, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NOW())',
          [name.trim(), lastname, apellido_paterno.trim(), apellido_materno.trim(), parseInt(edad), email.trim(), hash, 'student', language]
        );
        userId = result.insertId;
      } else {
        // Insertar solo con columnas básicas (compatibilidad)
        console.warn('⚠️  Columnas nuevas no encontradas, usando columnas básicas. Ejecuta: npm run migrate');
        const [result] = await pool.query(
          'INSERT INTO users (name, lastname, email, password, role, lenguaje, verified, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, NOW())',
          [name.trim(), lastname, email.trim(), hash, 'student', language]
        );
        userId = result.insertId;
      }
    } catch (dbError) {
      // Si falla, intentar con columnas básicas como último recurso
      if (dbError.code === 'ER_BAD_FIELD_ERROR') {
        console.warn('⚠️  Error con columnas, intentando con columnas básicas');
        try {
          const [result] = await pool.query(
            'INSERT INTO users (name, lastname, email, password, role, lenguaje, verified, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, NOW())',
            [name.trim(), lastname, email.trim(), hash, 'student', language]
          );
          userId = result.insertId;
        } catch (fallbackError) {
          throw fallbackError;
        }
      } else {
        throw dbError;
      }
    }

    // generar código numérico 6 dígitos
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 1000 * 60 * 15); // 15 min
    await pool.query('INSERT INTO tokens (user_id, token, type, expiration, created_at) VALUES (?, ?, ?, ?, NOW())',
      [userId, code, 'verify', expires]);

    // enviar correo con código - correo más profesional
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #0ea5e9; margin: 0;">🌍 SpeakLexi</h1>
            <p style="color: #666; margin-top: 10px;">Aprende idiomas de manera divertida</p>
          </div>
          
          <h2 style="color: #333;">¡Bienvenido/a, ${name}!</h2>
          
          <p style="color: #666; line-height: 1.6;">
            Gracias por registrarte en SpeakLexi. Para completar tu registro y comenzar a aprender, 
            necesitamos verificar tu cuenta.
          </p>
          
          <div style="background: #f0f9ff; border: 2px solid #0ea5e9; border-radius: 8px; padding: 20px; text-align: center; margin: 30px 0;">
            <p style="margin: 0; color: #666; font-size: 14px;">Tu código de verificación es:</p>
            <h1 style="color: #0ea5e9; font-size: 36px; margin: 10px 0; letter-spacing: 5px;">${code}</h1>
            <p style="margin: 0; color: #999; font-size: 12px;">Este código expira en 15 minutos</p>
          </div>
          
          <p style="color: #666; line-height: 1.6; font-size: 14px;">
            Ingresa este código en la página de verificación para activar tu cuenta y comenzar tu 
            viaje de aprendizaje de idiomas.
          </p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef;">
            <p style="color: #999; font-size: 12px; margin: 0;">
              Si no solicitaste este registro, puedes ignorar este correo.
            </p>
            <p style="color: #999; font-size: 12px; margin: 5px 0 0 0;">
              Equipo SpeakLexi
            </p>
          </div>
        </div>
      </div>
    `;
    
    try {
      await sendMail(email, 'Verifica tu cuenta SpeakLexi - Código de verificación', html);
      res.json({ message: 'Usuario creado exitosamente. Revisa tu correo electrónico para verificar tu cuenta.' });
    } catch (mailError) {
      console.error('Error enviando correo:', mailError);
      // Aún así guardamos el usuario, pero informamos del error de email
      res.json({ 
        message: 'Usuario creado, pero hubo un problema al enviar el correo. Contacta al soporte.',
        warning: 'Error de correo'
      });
    }
  } catch (err) {
    console.error('Error en registro:', err);
    console.error('Detalles del error:', err.message);
    console.error('Stack:', err.stack);
    
    // Mensaje de error más específico
    let errorMessage = 'Error en el servidor. Por favor intenta de nuevo.';
    if (err.code === 'ER_BAD_FIELD_ERROR') {
      errorMessage = 'Error: La base de datos no tiene las columnas necesarias. Ejecuta el script de migración.';
    } else if (err.code === 'ECONNREFUSED') {
      errorMessage = 'Error: No se puede conectar a la base de datos. Verifica que MySQL esté corriendo.';
    } else if (err.message) {
      errorMessage = `Error: ${err.message}`;
    }
    
    res.status(500).json({ error: errorMessage });
  }
}

async function verifyCode(req, res) {
  try {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ error: 'Faltan campos.' });

    const [[user]] = await pool.query('SELECT id, verified FROM users WHERE email = ?', [email]);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });
    if (user.verified) return res.json({ message: 'Usuario ya verificado.' });

    const [rows] = await pool.query('SELECT * FROM tokens WHERE user_id = ? AND token = ? AND type = ? AND expiration > NOW()',
      [user.id, code, 'verify']);
    if (!rows.length) return res.status(400).json({ error: 'Código inválido o expirado.' });

    // marcar usuario verificado
    await pool.query('UPDATE users SET verified = 1 WHERE id = ?', [user.id]);
    // eliminar token usado
    await pool.query('DELETE FROM tokens WHERE id = ?', [rows[0].id]);

    res.json({ message: 'Cuenta verificada correctamente.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor.' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Faltan campos.' });

    const [rows] = await pool.query('SELECT id, password, role, verified, name, level, deleted_at, can_reactivate_until FROM users WHERE email = ?', [email]);
    if (!rows.length) return res.status(400).json({ error: 'Usuario no encontrado.' });

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ error: 'Contraseña incorrecta.' });
    
    // Verificar si la cuenta está eliminada pero puede reactivarse
    if (user.deleted_at) {
      if (user.can_reactivate_until && new Date(user.can_reactivate_until) > new Date()) {
        // Reactivar cuenta
        await pool.query('UPDATE users SET deleted_at = NULL, can_reactivate_until = NULL WHERE id = ?', [user.id]);
      } else {
        return res.status(403).json({ error: 'Cuenta eliminada permanentemente.' });
      }
    }
    
    if (!user.verified) return res.status(403).json({ error: 'Cuenta no verificada. Revisa tu correo.' });

    const token = jwt.sign({ userId: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '8h' });
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        role: user.role,
        level: user.level,
        needsLevel: !user.level
      } 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor.' });
  }
}

async function requestReset(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Falta email.' });

    const [[user]] = await pool.query('SELECT id, name FROM users WHERE email = ?', [email]);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });

    const token = uuidv4();
    const expiration = new Date(Date.now() + 1000 * 60 * 60); // 1h
    await pool.query('INSERT INTO tokens (user_id, token, type, expiration, created_at) VALUES (?, ?, ?, ?, NOW())',
      [user.id, token, 'reset', expiration]);

    const link = `${process.env.FRONTEND_URL || 'http://localhost:5500'}/reset_password.html?token=${token}`;
    const html = `<p>Hola ${user.name}, haz click para restablecer tu contraseña: <a href="${link}">Reset password</a></p>`;
    await sendMail(req.body.email, 'Reset de contraseña SpeakLexi', html);
    res.json({ message: 'Enviado enlace de recuperación al correo.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor.' });
  }
}

async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) return res.status(400).json({ error: 'Faltan campos.' });

    const [rows] = await pool.query('SELECT * FROM tokens WHERE token = ? AND type = ? AND expiration > NOW()', [token, 'reset']);
    if (!rows.length) return res.status(400).json({ error: 'Token inválido o expirado.' });

    const row = rows[0];
    const hash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hash, row.user_id]);
    await pool.query('DELETE FROM tokens WHERE id = ?', [row.id]);

    res.json({ message: 'Contraseña actualizada.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el servidor.' });
  }
}

async function setLevel(req, res) {
  try {
    const { level, language } = req.body;
    const userId = req.user.userId;
    
    if (!level) return res.status(400).json({ error: 'Nivel requerido' });
    
    await pool.query(
      'INSERT INTO user_language_levels (user_id, language, level) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE level = ?',
      [userId, language || 'english', level, level]
    );
    
    await pool.query('UPDATE users SET level = ? WHERE id = ?', [level, userId]);
    
    res.json({ message: 'Nivel guardado correctamente', level });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al guardar nivel' });
  }
}

async function getProfile(req, res) {
  try {
    const userId = req.user.userId;
    const [user] = await pool.query(
      'SELECT id, name, lastname, apellido_paterno, apellido_materno, edad, email, lenguaje, level, points, hearts, streak FROM users WHERE id = ?',
      [userId]
    );
    
    if (!user.length) return res.status(404).json({ error: 'Usuario no encontrado' });
    
    const [progress] = await pool.query(
      'SELECT COUNT(*) as lessons_completed FROM progress WHERE user_id = ? AND completed = 1',
      [userId]
    );
    
    res.json({
      ...user[0],
      lessons_completed: progress[0]?.lessons_completed || 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al obtener perfil' });
  }
}

async function changeLanguage(req, res) {
  try {
    const { language } = req.body;
    const userId = req.user.userId;
    
    if (!language) return res.status(400).json({ error: 'Idioma requerido' });
    
    await pool.query('UPDATE users SET lenguaje = ? WHERE id = ?', [language, userId]);
    
    res.json({ message: 'Idioma cambiado correctamente', language });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al cambiar idioma' });
  }
}

async function deleteAccount(req, res) {
  try {
    const userId = req.user.userId;
    const reactivateUntil = new Date();
    reactivateUntil.setDate(reactivateUntil.getDate() + 30);
    
    await pool.query(
      'UPDATE users SET deleted_at = NOW(), can_reactivate_until = ? WHERE id = ?',
      [reactivateUntil, userId]
    );
    
    res.json({ message: 'Cuenta eliminada. Puedes reactivarla en 30 días.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al eliminar cuenta' });
  }
}

module.exports = { register, verifyCode, login, requestReset, resetPassword, setLevel, getProfile, changeLanguage, deleteAccount };
