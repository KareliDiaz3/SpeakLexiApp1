# 🔐 Credenciales de Administradores - SpeakLexi

Este archivo contiene las credenciales de acceso para los diferentes roles administrativos de la aplicación.

## 📋 Credenciales

### 👨‍💼 Administrador de Contenido
- **Email:** `admin@speaklexi.com`
- **Contraseña:** `Admin123!`
- **Rol:** `admin`
- **Acceso:** Panel de administración completo

### 👨‍🏫 Profesor
- **Email:** `teacher@speaklexi.com`
- **Contraseña:** `Teacher123!`
- **Rol:** `teacher`
- **Acceso:** Panel de profesor para gestionar lecciones y estudiantes

### 🔧 Mantenimiento
- **Email:** `maintenance@speaklexi.com`
- **Contraseña:** `Maintenance123!`
- **Rol:** `maintenance`
- **Acceso:** Panel de mantenimiento para reportes y tareas del sistema

## 🚀 Cómo crear los usuarios

Para crear estos usuarios en la base de datos, ejecuta el siguiente comando desde la carpeta `Backend`:

```bash
npm run create-admins
```

Este script:
- Creará los usuarios si no existen
- Actualizará las contraseñas si los usuarios ya existen
- Mostrará las credenciales en la consola

## ⚠️ Importante

- **Guarda estas credenciales en un lugar seguro**
- **Cambia las contraseñas después del primer acceso**
- **No compartas estas credenciales públicamente**

## 📝 Notas

- Todos los usuarios están pre-verificados (`verified = 1`)
- Los usuarios se pueden crear múltiples veces sin problemas (se actualizarán si ya existen)
- Las contraseñas están hasheadas usando bcrypt

