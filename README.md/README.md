# SpeakLexi - Aplicación de Aprendizaje de Idiomas

Aplicación web para aprender idiomas tipo Duolingo con sistema de lecciones, progreso, recompensas y clasificaciones.

## 🚀 Cómo Iniciar la Aplicación

### 1. Instalar Dependencias

```bash
cd Backend
npm install
```

### 2. Configurar Base de Datos

1. Asegúrate de tener MySQL instalado y corriendo
2. **Ejecuta la migración automática** (recomendado):
   ```bash
   cd Backend
   npm run migrate
   ```
   
   O ejecuta manualmente el script SQL en `Backend/migrations/shema.sql` para crear la base de datos y tablas

3. Crea un archivo `.env` en la carpeta `Backend` con la siguiente configuración:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=Karamelo3!!
DB_NAME=speaklexi_db
JWT_SECRET=tu_clave_secreta
PORT=3001
FRONTEND_URL=http://localhost:3001
SMTP_SERVICE=gmail
SMTP_USER=donitasdechocolate01@gmail.com
SMTP_PASS=gthl njjo gafj pzcv
```

### 3. Iniciar el Servidor

```bash
cd Backend
npm start
```

### 4. Acceder a la Aplicación

Abre tu navegador y ve a:
```
http://localhost:3001
```

## 📋 Funcionalidades

- ✅ Registro e inicio de sesión con verificación por email
- ✅ Recuperación de contraseña
- ✅ Examen inicial de nivel (10 preguntas)
- ✅ Sistema de lecciones interactivas
- ✅ Progreso y recompensas (puntos, corazones, racha)
- ✅ Tablas de clasificación
- ✅ Perfil de usuario con cambio de idioma
- ✅ Panel de administrador para crear lecciones
- ✅ Panel de profesor para ver estadísticas
- ✅ Sistema de retroalimentación/comentarios
- ✅ Panel de mantenimiento

## 👥 Roles de Usuario

- **Student**: Puede tomar lecciones, ver progreso y clasificaciones
- **Admin/Teacher**: Puede crear lecciones y ver estadísticas
- **Maintenance**: Puede gestionar reportes y tareas de mantenimiento

## 🛠️ Tecnologías

- Backend: Node.js + Express
- Base de Datos: MySQL
- Frontend: HTML, CSS, JavaScript vanilla
- Autenticación: JWT
- Email: Nodemailer
