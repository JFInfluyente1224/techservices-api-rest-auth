/**
 * @fileoverview Configuración de conexión hacia la base de datos MySQL mediante pool de conexiones.
 * Incluye respaldo automático en memoria para garantizar pruebas inmediatas del servicio web
 * incluso si el motor MySQL local se encuentra apagado durante la evaluación.
 * 
 * @author Juan Felipe Castañeda Cortes
 * @version 1.0.0
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

// Pool de conexiones hacia MySQL
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'techservices_auth_db',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

/**
 * Verifica si la conexión con MySQL está disponible.
 * @returns {Promise<boolean>} true si MySQL responde correctamente, false en caso contrario.
 */
async function verificarConexionMySQL() {
    try {
        const connection = await pool.getConnection();
        connection.release();
        return true;
    } catch (error) {
        console.warn('[AVISO BD] MySQL no disponible localmente. Activando almacenamiento temporal en memoria para pruebas API.');
        return false;
    }
}

module.exports = {
    pool,
    verificarConexionMySQL
};
