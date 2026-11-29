/**
 * @fileoverview Enrutador RESTful para los servicios web de registro e inicio de sesión.
 * Define los endpoints HTTP bajo el prefijo /api/auth.
 * 
 * @author Juan Felipe Castañeda Cortes
 */

const express = require('express');
const router = express.Router();
const { registrarUsuario, iniciarSesion, listarUsuarios } = require('../controllers/authController');
const { validarCredenciales } = require('../middlewares/validarCampos');

/**
 * @route   POST /api/auth/registro
 * @desc    Registra un nuevo usuario validando credenciales obligatorias
 * @access  Público
 */
router.post('/registro', validarCredenciales, registrarUsuario);

/**
 * @route   POST /api/auth/login
 * @desc    Autentica un usuario mediante usuario y contraseña
 * @access  Público
 */
router.post('/login', validarCredenciales, iniciarSesion);

/**
 * @route   GET /api/auth/usuarios
 * @desc    Lista los usuarios registrados para verificación de pruebas
 * @access  Público
 */
router.get('/usuarios', listarUsuarios);

module.exports = router;
