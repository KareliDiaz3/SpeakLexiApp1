// Script para actualizar la columna level a VARCHAR(20)
const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixLevelColumn() {
  let connection;
  try {
    console.log('🔧 Actualizando columna level...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'Karamelo3!!',
      database: process.env.DB_NAME || 'speaklexi_db'
    });

    console.log('✅ Conectado a la base de datos');

    // Actualizar columna level en lessons
    await connection.query("ALTER TABLE lessons MODIFY COLUMN level VARCHAR(20) DEFAULT 'A1'");
    console.log('✅ Columna level actualizada en tabla lessons');

    // Actualizar columna level en users si existe
    try {
      await connection.query("ALTER TABLE users MODIFY COLUMN level VARCHAR(20) DEFAULT NULL");
      console.log('✅ Columna level actualizada en tabla users');
    } catch (err) {
      if (err.code !== 'ER_BAD_FIELD_ERROR') {
        throw err;
      }
      console.log('⚠️  Columna level no existe en users o ya está actualizada');
    }

    console.log('\n🎉 ¡Completado!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

fixLevelColumn();


