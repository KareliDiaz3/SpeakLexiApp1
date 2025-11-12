// backend/mailer.js
require('dotenv').config();
const nodemailer = require('nodemailer');

// Verificar que las credenciales estén configuradas
if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
  console.warn('⚠️  ADVERTENCIA: SMTP_USER o SMTP_PASS no están configurados en .env');
  console.warn('   Los correos no se enviarán hasta que configures estas variables.');
}

const transporter = nodemailer.createTransport({
  service: process.env.SMTP_SERVICE || 'gmail',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendMail(to, subject, html) {
  // Si no hay credenciales configuradas, lanzar error
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error('Credenciales de correo no configuradas. Configura SMTP_USER y SMTP_PASS en .env');
  }
  
  try {
    const info = await transporter.sendMail({
      from: `"SpeakLexi" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`✅ Correo enviado a ${to}`);
    return info;
  } catch (error) {
    console.error('❌ Error enviando correo:', error.message);
    throw error;
  }
}

module.exports = { sendMail };

