# TechServices API REST - Servicio Web de Registro e Inicio de Sesión

**Evidencia:** GA7-220501096-AA5-EV01  
**Aprendiz:** Juan Felipe Castañeda Cortes  
**Programa:** Análisis y Desarrollo de Software (ADSO) - SENA  

## 1. Requisitos e Instalación
1. Instalar **Node.js (v18+)**.
2. Ejecutar `database/techservices_auth_db.sql` en MySQL (opcional, la API cuenta con respaldo automático en memoria si MySQL está apagado).
3. Instalar dependencias y arrancar el servidor:
   ```bash
   npm install
   npm start
   ```
4. Importar `docs/TechServices_Auth_Postman_Collection.json` en **Postman** o **Thunder Client** para probar el registro (`POST /api/auth/registro`) y el inicio de sesión (`POST /api/auth/login`).
