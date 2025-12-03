// src/utils/mailer.js
const nodemailer = require('nodemailer');

const { EMAIL_USER, EMAIL_PASS } = process.env;

if (!EMAIL_USER || !EMAIL_PASS) {
    console.error("Faltan variables de entorno EMAIL_USER o EMAIL_PASS para el mailer.");
}

const transporter = nodemailer.createTransport({
    service: 'gmail', 
    port: 587,
    auth: {
        user: EMAIL_USER, 
        pass: EMAIL_PASS  
    }
});

/**
 * Función genérica para enviar correos.
 * @param {string} to - Destinatario del correo.
 * @param {string} subject - Asunto del correo.
 * @param {string} html - Contenido HTML del correo.
 */
const sendMail = async (to, subject, html) => {
    const mailOptions = {
        from: EMAIL_USER,
        to,
        subject,
        html,
    };
    
    try {
        const result = await transporter.sendMail(mailOptions);
        console.log(`Correo enviado a ${to}: ${result.response}`);
        return result;
    } catch (error) {
        console.error('Error al enviar correo:', error);
        throw new Error('Falló el envío del correo de restablecimiento.');
    }
};

module.exports = { sendMail };