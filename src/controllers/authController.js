/**
 * @fileoverview Controlador de Autenticación (Registro e Inicio de Sesión).
 * Implementa los servicios web RESTful solicitados en la evidencia GA7-220501096-AA5-EV01:
 *  1. Servicio de Registro de Usuario (POST /api/auth/registro)
 *  2. Servicio de Inicio de Sesión / Autenticación (POST /api/auth/login)
 *  3. Servicio de Consulta de Usuarios Registrados (GET /api/auth/usuarios)
 * 
 * @author Juan Felipe Castañeda Cortes
 */

const bcrypt = require('bcryptjs');
const { pool, verificarConexionMySQL } = require('../config/db');

// Almacenamiento en memoria como respaldo en caso de ejecutar sin servidor MySQL activo
const usuariosMemoria = [];

/**
 * Servicio Web 1: Registro de nuevo usuario en el sistema.
 * Recibe usuario, contrasena, correo y nombre_completo; encripta la contraseña y persiste el registro.
 * 
 * @param {import('express').Request} req - Objeto de solicitud HTTP
 * @param {import('express').Response} res - Objeto de respuesta HTTP
 */
async function registrarUsuario(req, res) {
    try {
        const { usuario, contrasena, correo, nombre_completo } = req.body;
        const usuarioNormalizado = usuario.trim().toLowerCase();
        const correoFinal = correo ? correo.trim().toLowerCase() : `${usuarioNormalizado}@techservices.com`;
        const nombreFinal = nombre_completo ? nombre_completo.trim() : usuario.trim();

        // Encriptar la contraseña utilizando hash seguro bcrypt (10 rondas de sal)
        const salt = await bcrypt.genSalt(10);
        const contrasenaHash = await bcrypt.hash(contrasena, salt);

        const mysqlActivo = await verificarConexionMySQL();

        if (mysqlActivo) {
            // Verificar si el usuario ya existe en la base de datos MySQL
            const [existentes] = await pool.query(
                'SELECT id_usuario FROM usuarios WHERE usuario = ? OR correo = ?',
                [usuarioNormalizado, correoFinal]
            );

            if (existentes.length > 0) {
                return res.status(409).json({
                    exito: false,
                    mensaje: 'Error en el registro: El nombre de usuario o correo ya se encuentra registrado.'
                });
            }

            // Insertar nuevo usuario en MySQL
            const [resultado] = await pool.query(
                'INSERT INTO usuarios (usuario, correo, contrasena_hash, nombre_completo) VALUES (?, ?, ?, ?)',
                [usuarioNormalizado, correoFinal, contrasenaHash, nombreFinal]
            );

            return res.status(201).json({
                exito: true,
                mensaje: 'Registro de usuario realizado satisfactoriamente.',
                datos: {
                    id_usuario: resultado.insertId,
                    usuario: usuarioNormalizado,
                    correo: correoFinal,
                    nombre_completo: nombreFinal
                }
            });
        } else {
            // Modo respaldo en memoria
            const existeMem = usuariosMemoria.find(u => u.usuario === usuarioNormalizado);
            if (existeMem) {
                return res.status(409).json({
                    exito: false,
                    mensaje: 'Error en el registro: El nombre de usuario ya existe.'
                });
            }

            const nuevoUsuario = {
                id_usuario: usuariosMemoria.length + 1,
                usuario: usuarioNormalizado,
                correo: correoFinal,
                contrasena_hash: contrasenaHash,
                nombre_completo: nombreFinal,
                fecha_creacion: new Date().toISOString()
            };
            usuariosMemoria.push(nuevoUsuario);

            return res.status(201).json({
                exito: true,
                mensaje: 'Registro de usuario realizado satisfactoriamente.',
                datos: {
                    id_usuario: nuevoUsuario.id_usuario,
                    usuario: nuevoUsuario.usuario,
                    correo: nuevoUsuario.correo,
                    nombre_completo: nuevoUsuario.nombre_completo
                }
            });
        }
    } catch (error) {
        console.error('[ERROR REGISTRO]', error);
        return res.status(500).json({
            exito: false,
            mensaje: 'Error interno del servidor al procesar el registro.'
        });
    }
}

/**
 * Servicio Web 2: Inicio de Sesión (Autenticación).
 * Recibe un usuario y una contraseña; valida las credenciales y retorna:
 *  - HTTP 200 con mensaje "Autenticación satisfactoria" si las credenciales coinciden.
 *  - HTTP 401 con mensaje "Error en la autenticación" si el usuario no existe o la contraseña es incorrecta.
 * 
 * @param {import('express').Request} req - Objeto de solicitud HTTP
 * @param {import('express').Response} res - Objeto de respuesta HTTP
 */
async function iniciarSesion(req, res) {
    try {
        const { usuario, contrasena } = req.body;
        const usuarioNormalizado = usuario.trim().toLowerCase();

        const mysqlActivo = await verificarConexionMySQL();
        let registroUsuario = null;

        if (mysqlActivo) {
            // Consultar usuario por nombre de usuario en MySQL
            const [filas] = await pool.query(
                'SELECT id_usuario, usuario, correo, contrasena_hash, nombre_completo, rol FROM usuarios WHERE usuario = ? AND estado = 1',
                [usuarioNormalizado]
            );
            if (filas.length > 0) {
                registroUsuario = filas[0];
            }
        } else {
            // Consultar usuario en almacenamiento en memoria
            registroUsuario = usuariosMemoria.find(u => u.usuario === usuarioNormalizado) || null;
        }

        // Si el usuario no existe en el sistema, devolver error en la autenticación
        if (!registroUsuario) {
            return res.status(401).json({
                exito: false,
                mensaje: 'Error en la autenticación: Usuario o contraseña incorrectos.'
            });
        }

        // Comparar la contraseña enviada en texto plano contra el hash almacenado
        const contrasenaValida = await bcrypt.compare(contrasena, registroUsuario.contrasena_hash);

        if (!contrasenaValida) {
            return res.status(401).json({
                exito: false,
                mensaje: 'Error en la autenticación: Usuario o contraseña incorrectos.'
            });
        }

        // Si la verificación es exitosa, devolver respuesta satisfactoria
        return res.status(200).json({
            exito: true,
            mensaje: 'Autenticación satisfactoria.',
            usuario: {
                id_usuario: registroUsuario.id_usuario,
                usuario: registroUsuario.usuario,
                nombre_completo: registroUsuario.nombre_completo,
                correo: registroUsuario.correo
            }
        });
    } catch (error) {
        console.error('[ERROR LOGIN]', error);
        return res.status(500).json({
            exito: false,
            mensaje: 'Error interno del servidor durante el proceso de autenticación.'
        });
    }
}

/**
 * Servicio auxiliar GET para verificar los usuarios registrados (sin exponer contraseñas).
 */
async function listarUsuarios(req, res) {
    try {
        const mysqlActivo = await verificarConexionMySQL();
        if (mysqlActivo) {
            const [filas] = await pool.query(
                'SELECT id_usuario, usuario, correo, nombre_completo, fecha_creacion FROM usuarios'
            );
            return res.status(200).json({ exito: true, total: filas.length, usuarios: filas });
        } else {
            const listadoSeguro = usuariosMemoria.map(({ contrasena_hash, ...resto }) => resto);
            return res.status(200).json({ exito: true, total: listadoSeguro.length, usuarios: listadoSeguro });
        }
    } catch (error) {
        return res.status(500).json({ exito: false, mensaje: 'Error al consultar usuarios.' });
    }
}

module.exports = {
    registrarUsuario,
    iniciarSesion,
    listarUsuarios
};
