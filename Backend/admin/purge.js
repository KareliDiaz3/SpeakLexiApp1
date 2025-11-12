// backend/admin/purge.js
const pool = require('../db');

/**
 * Limpia tokens expirados de la base de datos
 */
async function purgeExpiredTokens() {
  try {
    const [result] = await pool.query(
      'DELETE FROM tokens WHERE expiration < NOW()'
    );
    console.log(`✅ Tokens expirados eliminados: ${result.affectedRows}`);
    return result.affectedRows;
  } catch (err) {
    console.error('❌ Error purgando tokens:', err);
    throw err;
  }
}

/**
 * Limpia reportes resueltos/descartados antiguos (más de 30 días)
 */
async function purgeOldReports() {
  try {
    const [result] = await pool.query(
      `DELETE FROM reports 
       WHERE status IN ('resolved', 'dismissed') 
       AND resolved_at < DATE_SUB(NOW(), INTERVAL 30 DAY)`
    );
    console.log(`✅ Reportes antiguos eliminados: ${result.affectedRows}`);
    return result.affectedRows;
  } catch (err) {
    console.error('❌ Error purgando reportes:', err);
    throw err;
  }
}

/**
 * Ejecuta todas las tareas de limpieza
 */
async function runPurge() {
  console.log('🧹 Iniciando limpieza de datos...');
  try {
    const tokensDeleted = await purgeExpiredTokens();
    const reportsDeleted = await purgeOldReports();
    console.log(`✅ Limpieza completada. Tokens: ${tokensDeleted}, Reportes: ${reportsDeleted}`);
  } catch (err) {
    console.error('❌ Error en limpieza:', err);
  }
}

// Si se ejecuta directamente
if (require.main === module) {
  runPurge().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = { purgeExpiredTokens, purgeOldReports, runPurge };


