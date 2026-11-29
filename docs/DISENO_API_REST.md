# Diseño Técnico del Servicio Web API RESTful (Registro e Inicio de Sesión)

**Evidencia:** GA7-220501096-AA5-EV01  
**Aprendiz:** Juan Felipe Castañeda Cortes  
**Programa:** Análisis y Desarrollo de Software (ADSO) - SENA  
**Proyecto Formativo:** Construcción de software integrador de tecnologías orientadas a servicios  

## 1. Arquitectura del Servicio Web
El servicio web fue diseñado bajo el estilo arquitectónico **REST (Representational State Transfer)** utilizando **Node.js + Express**, intercambio de datos en formato estándar **JSON**, cifrado de contraseñas mediante **bcryptjs** y persistencia relacional en **MySQL** (con respaldo automático en memoria para entornos de prueba sin motor SQL activo).

## 2. Especificación de Endpoints

| Servicio | Método HTTP | URI | Cuerpo de Solicitud (JSON) | Respuestas HTTP |
| :--- | :---: | :--- | :--- | :--- |
| **Registro de Usuario** | `POST` | `/api/auth/registro` | `{"usuario": "...", "contrasena": "...", "correo": "...", "nombre_completo": "..."}` | `201 Created`: Registro satisfactorio.<br>`400 Bad Request`: Campos vacíos.<br>`409 Conflict`: Usuario duplicado. |
| **Inicio de Sesión** | `POST` | `/api/auth/login` | `{"usuario": "...", "contrasena": "..."}` | `200 OK`: *"Autenticación satisfactoria."*<br>`401 Unauthorized`: *"Error en la autenticación."* |
| **Consulta Usuarios** | `GET` | `/api/auth/usuarios` | No requiere | `200 OK`: Lista de usuarios sin hash. |
