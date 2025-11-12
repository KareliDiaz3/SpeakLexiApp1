-- Script de migración para agregar nuevos campos a la tabla users
-- Ejecuta este script en MySQL si ya tienes la tabla users creada

USE speaklexi_db;

-- Verificar y agregar apellido_paterno si no existe
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
  WHERE TABLE_SCHEMA = 'speaklexi_db' 
  AND TABLE_NAME = 'users' 
  AND COLUMN_NAME = 'apellido_paterno');

SET @sql = IF(@col_exists = 0, 
  'ALTER TABLE users ADD COLUMN apellido_paterno VARCHAR(50) AFTER lastname', 
  'SELECT "Columna apellido_paterno ya existe" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verificar y agregar apellido_materno si no existe
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
  WHERE TABLE_SCHEMA = 'speaklexi_db' 
  AND TABLE_NAME = 'users' 
  AND COLUMN_NAME = 'apellido_materno');

SET @sql = IF(@col_exists = 0, 
  'ALTER TABLE users ADD COLUMN apellido_materno VARCHAR(50) AFTER apellido_paterno', 
  'SELECT "Columna apellido_materno ya existe" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verificar y agregar edad si no existe
SET @col_exists = (SELECT COUNT(*) FROM information_schema.COLUMNS 
  WHERE TABLE_SCHEMA = 'speaklexi_db' 
  AND TABLE_NAME = 'users' 
  AND COLUMN_NAME = 'edad');

SET @sql = IF(@col_exists = 0, 
  'ALTER TABLE users ADD COLUMN edad INT AFTER apellido_materno', 
  'SELECT "Columna edad ya existe" as message');
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Versión simple (si la versión anterior no funciona):
-- ALTER TABLE users ADD COLUMN apellido_paterno VARCHAR(50);
-- ALTER TABLE users ADD COLUMN apellido_materno VARCHAR(50);
-- ALTER TABLE users ADD COLUMN edad INT;
