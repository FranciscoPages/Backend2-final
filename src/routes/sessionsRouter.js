const express = require('express');
const router = express.Router();
const passport = require('passport');
const jwt = require('jsonwebtoken');
const UserService = require('../services/userService'); 

const JWT_SECRET = process.env.JWT_SECRET || 'tu_secreto_debe_ser_mas_seguro';


router.post('/register', 
  passport.authenticate('register', { failureRedirect: '/api/sessions/failregister' }),
  (req, res) => {
    res.status(201).json({ 
      status: 'success', 
      message: 'Registro exitoso', 
      user: req.user 
    });
  }
);

router.post('/login', 
  passport.authenticate('login', { failureRedirect: '/api/sessions/faillogin' }),
  (req, res) => {

    const userPayload = { 
        id: req.user._id, 
        email: req.user.email,
        role: req.user.role || 'user'
    };
    
    const token = jwt.sign(userPayload, JWT_SECRET, { expiresIn: '1h' });
    
    res.cookie('coderCookieToken', token, {
        maxAge: 60 * 60 * 1000, 
        httpOnly: true 
    })
    .json({ 
      status: 'success', 
      message: 'Login exitoso y token generado',
    });
  }// Importa el servicio para llamar a los nuevos métodos

// RUTAS DE RECUPERACIÓN DE CONTRASEÑA

// 1. Endpoint para solicitar el envío del correo (se envía el email)
// 1. Endpoint para solicitar el envío del correo (se envía el email)
router.post('/forgot-password', async (req, res) => { // <-- Inicio de la función ASÍNCRONA
  try { // <-- Inicio del TRY
      
      // Desestructuración del email
      const { email } = req.body; 
      
      await UserService.sendPasswordResetEmail(email);

      // RESPUESTA AMIGABLE: Siempre decimos que se envió para evitar adivinación de emails.
      res.json({ status: 'success', message: 'Si el email existe, se ha enviado un enlace de restablecimiento.' });
      
  } catch (error) { // <-- Inicio del CATCH
      
      console.error('Error en /forgot-password:', error.message);
      // Esto solo debería atrapar errores de envío de correo
      res.status(500).json({ status: 'error', error: error.message });
      
  }
});

// 2. Endpoint para cambiar la contraseña (se recibe el token y la nueva contraseña)
router.post('/reset-password', async (req, res) => {
    try {
        const { token, newPassword } = req.body;
        
        // La lógica del servicio valida el token, expiración y compara contraseñas
        await UserService.resetPassword(token, newPassword);
        
        res.json({ status: 'success', message: 'Contraseña restablecida con éxito.' });
    } catch (error) {
        // Manejo de errores específicos del servicio
        if (error.message.includes('Token inválido') || error.message.includes('no puede ser igual')) {
             return res.status(400).json({ status: 'error', error: error.message });
        }
        res.status(500).json({ status: 'error', error: 'Error al restablecer la contraseña.' });
    }
});

module.exports = router;
