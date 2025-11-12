@echo off
echo 🔍 Verificando si el puerto 3001 está en uso...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do (
    echo ⚠️  Puerto 3001 en uso. Deteniendo proceso...
    taskkill /F /PID %%a >nul 2>&1
    timeout /t 2 >nul
)

echo 🚀 Iniciando servidor SpeakLexi...
npm start


