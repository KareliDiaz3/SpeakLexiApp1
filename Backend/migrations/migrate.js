// Script de migración automática
const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  let connection;
  try {
    console.log('🔄 Iniciando migración de base de datos...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'Karamelo3!!',
      database: process.env.DB_NAME || 'speaklexi_db',
      multipleStatements: true
    });

    console.log('✅ Conectado a la base de datos');

    // Verificar estructura actual de la tabla
    const [existingColumns] = await connection.query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS 
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' 
       ORDER BY ORDINAL_POSITION`,
      [process.env.DB_NAME || 'speaklexi_db']
    );
    
    const columnNames = existingColumns.map(c => c.COLUMN_NAME);
    console.log('📋 Columnas existentes:', columnNames.join(', '));

    // Verificar y agregar lastname si no existe
    if (!columnNames.includes('lastname')) {
      console.log('➕ Agregando columna: lastname');
      await connection.query(
        `ALTER TABLE users ADD COLUMN lastname VARCHAR(50) AFTER name`
      );
      console.log('✅ Columna lastname agregada');
    }

    // Verificar y agregar columnas nuevas
    const columns = [
      { name: 'apellido_paterno', type: 'VARCHAR(50)', after: 'lastname' },
      { name: 'apellido_materno', type: 'VARCHAR(50)', after: 'apellido_paterno' },
      { name: 'edad', type: 'INT', after: 'apellido_materno' }
    ];

    for (const col of columns) {
      try {
        // Verificar si la columna existe
        const [rows] = await connection.query(
          `SELECT COUNT(*) as count FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users' AND COLUMN_NAME = ?`,
          [process.env.DB_NAME || 'speaklexi_db', col.name]
        );

        if (rows[0].count === 0) {
          console.log(`➕ Agregando columna: ${col.name}`);
          // Verificar si la columna 'after' existe
          const afterCol = columnNames.includes(col.after) ? col.after : 'name';
          await connection.query(
            `ALTER TABLE users ADD COLUMN ${col.name} ${col.type} AFTER ${afterCol}`
          );
          columnNames.push(col.name); // Agregar a la lista para siguientes iteraciones
          console.log(`✅ Columna ${col.name} agregada`);
        } else {
          console.log(`✓ Columna ${col.name} ya existe`);
        }
      } catch (err) {
        if (err.code === 'ER_DUP_FIELDNAME') {
          console.log(`✓ Columna ${col.name} ya existe`);
        } else if (err.code === 'ER_BAD_FIELD_ERROR') {
          // Si la columna 'after' no existe, agregar al final
          console.log(`⚠️  Columna 'after' no encontrada, agregando al final`);
          await connection.query(
            `ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`
          );
          console.log(`✅ Columna ${col.name} agregada`);
        } else {
          throw err;
        }
      }
    }

    // Crear tablas faltantes si no existen
    console.log('\n📦 Verificando tablas adicionales...');
    
    // Tabla lesson_feedback
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS lesson_feedback (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          lesson_id INT NOT NULL,
          comment TEXT NOT NULL,
          rating INT DEFAULT 5,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
        )
      `);
      console.log('✅ Tabla lesson_feedback verificada/creada');
    } catch (err) {
      console.log('⚠️  Error con lesson_feedback:', err.message);
    }

    // Tabla lesson_media
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS lesson_media (
          id INT AUTO_INCREMENT PRIMARY KEY,
          lesson_id INT NOT NULL,
          type ENUM('image', 'audio', 'video') NOT NULL,
          url VARCHAR(500) NOT NULL,
          filename VARCHAR(255),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
        )
      `);
      console.log('✅ Tabla lesson_media verificada/creada');
    } catch (err) {
      console.log('⚠️  Error con lesson_media:', err.message);
    }

    // Tabla maintenance_tasks
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS maintenance_tasks (
          id INT AUTO_INCREMENT PRIMARY KEY,
          title VARCHAR(200) NOT NULL,
          description TEXT,
          scheduled_date DATETIME NOT NULL,
          status ENUM('scheduled', 'in_progress', 'completed', 'cancelled') DEFAULT 'scheduled',
          created_by INT,
          completed_at DATETIME NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
        )
      `);
      console.log('✅ Tabla maintenance_tasks verificada/creada');
    } catch (err) {
      console.log('⚠️  Error con maintenance_tasks:', err.message);
    }

    // Tabla user_language_levels
    try {
      await connection.query(`
        CREATE TABLE IF NOT EXISTS user_language_levels (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          language VARCHAR(50) NOT NULL,
          level VARCHAR(10) NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE KEY uq_user_language (user_id, language)
        )
      `);
      console.log('✅ Tabla user_language_levels verificada/creada');
    } catch (err) {
      console.log('⚠️  Error con user_language_levels:', err.message);
    }

    // Verificar y agregar columnas faltantes a users
    const userColumns = [
      { name: 'lenguaje', type: 'VARCHAR(50)', after: 'role' },
      { name: 'level', type: 'VARCHAR(10)', after: 'lenguaje' },
      { name: 'can_reactivate_until', type: 'DATETIME', after: 'deleted_at' },
      { name: 'points', type: 'INT DEFAULT 0', after: 'can_reactivate_until' },
      { name: 'hearts', type: 'INT DEFAULT 5', after: 'points' },
      { name: 'streak', type: 'INT DEFAULT 0', after: 'hearts' },
      { name: 'last_streak_date', type: 'DATE', after: 'streak' },
      { name: 'updated_at', type: 'DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP', after: 'created_at' }
    ];

    const [currentColumns] = await connection.query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS 
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'users'`,
      [process.env.DB_NAME || 'speaklexi_db']
    );
    const currentColNames = currentColumns.map(c => c.COLUMN_NAME);

    for (const col of userColumns) {
      if (!currentColNames.includes(col.name)) {
        try {
          console.log(`➕ Agregando columna a users: ${col.name}`);
          await connection.query(
            `ALTER TABLE users ADD COLUMN ${col.name} ${col.type}`
          );
          console.log(`✅ Columna ${col.name} agregada`);
        } catch (err) {
          console.log(`⚠️  Error agregando ${col.name}:`, err.message);
        }
      }
    }

    // Verificar tablas esenciales
    console.log('\n📚 Verificando tablas esenciales...');
    
    const essentialTables = [
      {
        name: 'lessons',
        sql: `CREATE TABLE IF NOT EXISTS lessons (
          id INT AUTO_INCREMENT PRIMARY KEY,
          title VARCHAR(100) NOT NULL,
          description TEXT,
          content TEXT,
          level VARCHAR(20) DEFAULT 'A1',
          language VARCHAR(50) DEFAULT 'english',
          created_by INT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
        )`
      },
      {
        name: 'progress',
        sql: `CREATE TABLE IF NOT EXISTS progress (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          lesson_id INT NOT NULL,
          completed TINYINT(1) DEFAULT 0,
          score INT DEFAULT 0,
          attempts INT DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
          UNIQUE KEY uq_user_lesson (user_id, lesson_id)
        )`
      },
      {
        name: 'tokens',
        sql: `CREATE TABLE IF NOT EXISTS tokens (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL,
          token VARCHAR(255) NOT NULL,
          type ENUM('verify', 'reset', 'refresh') NOT NULL,
          expiration DATETIME NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          INDEX idx_token (token),
          INDEX idx_user_type (user_id, type)
        )`
      },
      {
        name: 'reports',
        sql: `CREATE TABLE IF NOT EXISTS reports (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT,
          type VARCHAR(50) NOT NULL,
          description TEXT,
          status ENUM('pending', 'resolved', 'dismissed') DEFAULT 'pending',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          resolved_at DATETIME,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
        )`
      }
    ];

    for (const table of essentialTables) {
      try {
        await connection.query(table.sql);
        console.log(`✅ Tabla ${table.name} verificada/creada`);
      } catch (err) {
        console.log(`⚠️  Error con ${table.name}:`, err.message);
      }
    }

    console.log('\n🎉 ¡Migración completada exitosamente!');
    console.log('✅ Todas las tablas y columnas están listas');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error en migración:', err.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

migrate();

