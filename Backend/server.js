// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./auth/auth.routes');
const placementRoutes = require('./auth/placement.routes');
const lessonsRoutes = require('./lessons/lessons.routes');
const feedbackRoutes = require('./lessons/feedback.routes');
const adminRoutes = require('./admin/admin.routes');
const leaderboardRoutes = require('./leaderboard.routes');
const maintenanceRoutes = require('./maintenance/maintenance.routes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/placement', placementRoutes);
app.use('/api/lessons', lessonsRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/maintenance', maintenanceRoutes);

// Serve frontend (static)
app.use(express.static(path.join(__dirname, '../Frontend')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../Frontend/index.html'));
});

// Start server
const PORT = process.env.PORT || 3001;

// Manejar errores de puerto en uso
const server = app.listen(PORT, () => {
  console.log(`✅ Backend corriendo en http://localhost:${PORT}`);
  console.log(`📱 Abre tu navegador en: http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Error: El puerto ${PORT} ya está en uso.`);
    console.error(`💡 Solución: Detén el proceso que usa el puerto o cambia el puerto en .env`);
    console.error(`   Para detener el proceso: netstat -ano | findstr :${PORT}`);
    process.exit(1);
  } else {
    throw err;
  }
});

