// backend/db.js
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'Karamelo3!!',
  database: process.env.DB_NAME || 'speaklexi_db',
  waitForConnections: true,
  connectionLimit: 10,
  reconnect: true
});

// Verificar conexión al iniciar
pool.getConnection()
  .then(connection => {
    console.log('✅ Conectado a la base de datos MySQL');
    connection.release();
  })
  .catch(err => {
    console.error('❌ Error conectando a la base de datos:', err.message);
    console.error('💡 Verifica que MySQL esté corriendo y las credenciales en .env sean correctas');
  });

module.exports = pool;

