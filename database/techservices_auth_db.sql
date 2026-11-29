-- ============================================================================
-- Base de Datos: techservices_auth_db
-- Proyecto Formativo: Construcción de software integrador de tecnologías orientadas a servicios
-- Evidencia: GA7-220501096-AA5-EV01 - Diseño y desarrollo de servicios web (API REST)
-- Aprendiz: Juan Felipe Castañeda Cortes
-- ============================================================================

CREATE DATABASE IF NOT EXISTS techservices_auth_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE techservices_auth_db;

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    correo VARCHAR(100) NOT NULL UNIQUE,
    contrasena_hash VARCHAR(255) NOT NULL,
    nombre_completo VARCHAR(120) NOT NULL,
    rol VARCHAR(30) NOT NULL DEFAULT 'USUARIO',
    estado TINYINT(1) NOT NULL DEFAULT 1,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
