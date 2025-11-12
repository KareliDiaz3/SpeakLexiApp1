// Script para crear usuarios administradores
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function createAdmins() {
  let connection;
  try {
    console.log('🔐 Iniciando creación de usuarios administradores...');
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'Karamelo3!!',
      database: process.env.DB_NAME || 'speaklexi_db'
    });

    console.log('✅ Conectado a la base de datos');

    // Definir usuarios administradores
    const admins = [
      {
        name: 'Admin',
        lastname: 'Contenido',
        apellido_paterno: 'Contenido',
        apellido_materno: '',
        edad: 30,
        email: 'admin@speaklexi.com',
        password: 'Admin123!',
        role: 'admin',
        verified: 1
      },
      {
        name: 'Profesor',
        lastname: 'SpeakLexi',
        apellido_paterno: 'SpeakLexi',
        apellido_materno: '',
        edad: 35,
        email: 'teacher@speaklexi.com',
        password: 'Teacher123!',
        role: 'teacher',
        verified: 1
      },
      {
        name: 'Mantenimiento',
        lastname: 'Sistema',
        apellido_paterno: 'Sistema',
        apellido_materno: '',
        edad: 28,
        email: 'maintenance@speaklexi.com',
        password: 'Maintenance123!',
        role: 'maintenance',
        verified: 1
      }
    ];

    console.log('\n📋 Credenciales de acceso:\n');
    console.log('═'.repeat(60));

    for (const admin of admins) {
      try {
        // Verificar si el usuario ya existe
        const [existing] = await connection.query(
          'SELECT id, email FROM users WHERE email = ?',
          [admin.email]
        );

        if (existing.length > 0) {
          console.log(`⚠️  Usuario ${admin.email} ya existe. Actualizando contraseña...`);
          const hash = await bcrypt.hash(admin.password, 10);
          await connection.query(
            'UPDATE users SET password = ?, role = ?, verified = 1 WHERE email = ?',
            [hash, admin.role, admin.email]
          );
          console.log(`✅ Contraseña actualizada para ${admin.email}`);
        } else {
          // Crear nuevo usuario
          const hash = await bcrypt.hash(admin.password, 10);
          await connection.query(
            `INSERT INTO users (name, lastname, apellido_paterno, apellido_materno, edad, email, password, role, verified, created_at) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NOW())`,
            [admin.name, admin.lastname, admin.apellido_paterno, admin.apellido_materno, admin.edad, admin.email, hash, admin.role]
          );
          console.log(`✅ Usuario ${admin.email} creado exitosamente`);
        }

        // Mostrar credenciales
        console.log(`\n👤 ${admin.role.toUpperCase()}:`);
        console.log(`   Email: ${admin.email}`);
        console.log(`   Contraseña: ${admin.password}`);
        console.log(`   Rol: ${admin.role}`);
        console.log('─'.repeat(60));
      } catch (err) {
        console.error(`❌ Error creando/actualizando ${admin.email}:`, err.message);
      }
    }

    console.log('\n🎉 ¡Proceso completado!');
    console.log('\n💡 Guarda estas credenciales en un lugar seguro.');
    console.log('═'.repeat(60));
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

createAdmins();

