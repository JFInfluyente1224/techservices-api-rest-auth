/**
 * @fileoverview Middleware encargado de validar la presencia y formato básico de los datos
 * enviados en el cuerpo (JSON) de las peticiones HTTP hacia los endpoints de registro e inicio de sesión.
 * 
 * @author Juan Felipe Castañeda Cortes
 */

/**
 * Valida que la petición contenga los campos obligatorios 'usuario' y 'contrasena'.
 */
function validarCredenciales(req, res, next) {
    const { usuario, contrasena } = req.body;

    // Verificar que ambos campos existan y no sean cadenas vacías
    if (!usuario || !contrasena || usuario.trim() === '' || contrasena.trim() === '') {
        return res.status(400).json({
            exito: false,
            mensaje: 'Error de validación: Los campos usuario y contrasena son obligatorios.'
        });
    }

    // Validar longitud mínima de seguridad para la contraseña
    if (contrasena.length < 4) {
        return res.status(400).json({
            exito: false,
            mensaje: 'Error de validación: La contraseña debe tener al menos 4 caracteres.'
        });
    }

    next();
}

module.exports = {
    validarCredenciales
};
