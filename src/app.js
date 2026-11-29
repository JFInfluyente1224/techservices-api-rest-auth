/**
 * @fileoverview Servidor principal API RESTful - TechServices SOA.
 * Expone los servicios web de Registro e Inicio de Sesión para consumo desde clientes Web, Móvil o Postman.
 * 
 * Evidencia: GA7-220501096-AA5-EV01 - Diseño y desarrollo de servicios web - caso
 * Aprendiz: Juan Felipe Castañeda Cortes
 * Programa: Análisis y Desarrollo de Software (ADSO) - SENA
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares globales para habilitar CORS y lectura de cuerpos en formato JSON
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta raíz informativa del servicio web (Healthcheck y documentación de endpoints)
app.get('/', (req, res) => {
    res.status(200).json({
        servicio: 'API RESTful de Autenticación - TechServices SOA',
        evidencia: 'GA7-220501096-AA5-EV01',
        aprendiz: 'Juan Felipe Castañeda Cortes',
        endpoints_disponibles: {
            registro: {
                metodo: 'POST',
                url: `http://localhost:${PORT}/api/auth/registro`,
                body_ejemplo: {
                    usuario: 'jcastaneda',
                    contrasena: 'ClaveSegura2026',
                    correo: 'juanfelipecascor@gmail.com',
                    nombre_completo: 'Juan Felipe Castañeda Cortes'
                }
            },
            inicio_sesion: {
                metodo: 'POST',
                url: `http://localhost:${PORT}/api/auth/login`,
                body_ejemplo: {
                    usuario: 'jcastaneda',
                    contrasena: 'ClaveSegura2026'
                }
            },
            consultar_usuarios: {
                metodo: 'GET',
                url: `http://localhost:${PORT}/api/auth/usuarios`
            }
        }
    });
});

// Montar rutas del módulo de autenticación
app.use('/api/auth', authRoutes);

// Manejo de rutas no encontradas (HTTP 404)
app.use((req, res) => {
    res.status(404).json({
        exito: false,
        mensaje: `El recurso solicitado (${req.method} ${req.originalUrl}) no existe en esta API.`
    });
});

// Iniciar escucha del servidor HTTP
app.listen(PORT, () => {
    console.log('====================================================================');
    console.log(`  API REST TechServices ejecutándose en: http://localhost:${PORT}`);
    console.log(`  Endpoint Registro:      POST http://localhost:${PORT}/api/auth/registro`);
    console.log(`  Endpoint Inicio Sesión: POST http://localhost:${PORT}/api/auth/login`);
    console.log('====================================================================');
});
