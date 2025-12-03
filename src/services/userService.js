// src/services/userService.js
const UserRepository = require('../repositories/UserRepository'); // Asumimos que tienes el repo
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN, BCRYPT_ROUNDS } = process.env;

class UserService {
    constructor() {
        this.userRepository = new UserRepository();
    }

    async registerUser(userData) {
        const existing = await this.userRepository.findByEmail(userData.email);
        if (existing) {
            throw new Error('User already exists'); // Usamos errores para que el Controller los maneje.
        }

        const saltRounds = parseInt(BCRYPT_ROUNDS || '10', 10);
        userData.password = bcrypt.hashSync(userData.password, saltRounds);

        const newUser = await this.userRepository.create(userData);
        
        return newUser;
    }

    async loginUser(email, password) {
        const user = await this.userRepository.findByEmail(email);
        if (!user) throw new Error('Invalid credentials');

        const isValid = bcrypt.compareSync(password, user.password);
        if (!isValid) throw new Error('Invalid credentials');

        const payload = { id: user._id, email: user.email, role: user.role };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN || '1h' });
        
        return { token, user };
    
    }
    // =========================================================
    // NUEVO MÉTODO 1: Enviar correo de restablecimiento
    // =========================================================
    async sendPasswordResetEmail(email) {
        const user = await this.userRepository.findByEmail(email);
        
        // **SEGURIDAD:** No lanzamos error si no existe para evitar enumeración de emails.
        if (!user) {
            console.warn(`Intento de restablecimiento fallido para email: ${email}`);
            return; 
        }

        // 1. Generar token único
        const resetToken = crypto.randomBytes(32).toString('hex');
        const tokenExpiration = new Date(Date.now() + 60 * 60 * 1000); // 1 hora de expiración

        // 2. Persistir el token y la expiración usando el Repository
        await this.userRepository.updateResetToken(user._id, resetToken, tokenExpiration);
        
        // 3. Crear el enlace de restablecimiento
        const resetLink = `http://localhost:${process.env.PORT || 8080}/reset-password?token=${resetToken}`;

        // 4. Enviar el correo con el enlace
        const htmlContent = `
            <p>Hola ${user.first_name},</p>
            <p>Has solicitado restablecer tu contraseña. Haz clic en el botón de abajo. Este enlace **expira en 1 hora**.</p>
            <a href="${resetLink}" style="padding: 10px 20px; background-color: #3f51b5; color: white; text-decoration: none; border-radius: 5px; display: inline-block;">Restablecer Contraseña</a>
            <p>Si no solicitaste esto, ignora este correo.</p>
        `;
        
        await sendMail(email, 'Restablecimiento de Contraseña de tu eCommerce', htmlContent);
        
        return true;
    }

    // =========================================================
    // NUEVO MÉTODO 2: Restablecer la contraseña
    // =========================================================
    async resetPassword(token, newPassword) {
        // 1. Validar Token: Busca el usuario y verifica que el token no esté expirado (lógica hecha en el DAO)
        const user = await this.userRepository.findByResetToken(token);
        
        if (!user) {
            throw new Error('Token inválido o expirado. Vuelve a solicitar el restablecimiento.');
        }

        // 2. Requisito Clave: Verificar que la nueva contraseña no sea la anterior
        const isSamePassword = bcrypt.compareSync(newPassword, user.password);
        if (isSamePassword) {
            throw new Error('La nueva contraseña no puede ser igual a la contraseña anterior.');
        }

        // 3. Hashear la nueva contraseña
        const saltRounds = parseInt(process.env.BCRYPT_ROUNDS || '10', 10);
        const hashedPassword = bcrypt.hashSync(newPassword, saltRounds);

        // 4. Actualizar contraseña y LIMPIAR los tokens usando el Repository
        await this.userRepository.updatePassword(user._id, hashedPassword);
        
        return user;
    }
}
    

module.exports = new UserService();