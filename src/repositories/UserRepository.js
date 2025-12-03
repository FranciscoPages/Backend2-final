// src/repositories/UserRepository.js
const UserManager = require('../dao/userManager'); // Importa tu clase DAO (Paso 1)
// const UserDTO = require('../dto/UserDTO'); // Puedes importar el DTO si quieres que el Repository lo maneje

class UserRepository {
    constructor() {
        this.dao = new UserManager(); // O usa la instancia singleton si tu DAO la provee
    }

    async findByEmail(email) {
        const user = await this.dao.findOne({ email });
        // Opcional: Aquí podrías transformar el objeto Mongoose a una Entidad/DTO si lo requieres.
        return user;
    }

    async create(userData) {
        const newUser = await this.dao.create(userData);
        return newUser;
    }

    // Si tu servicio necesita obtener todos los usuarios:
    // async findAll() {
    //     return await this.dao.getAll();
    // }
    // 1. Guarda el token temporal y su expiración
    async updateResetToken(userId, token, expiration) {
        // Llama al nuevo método que implementamos en el DAO
        return await this.dao.updateToken(userId, token, expiration);
    }

    // 2. Busca un usuario que tenga un token válido (no expirado)
    async findByResetToken(token) {
        // Llama al nuevo método en el DAO
        return await this.dao.findByResetToken(token);
    }

    // 3. Actualiza la contraseña y limpia los campos de token
    async updatePassword(userId, hashedPassword) {
        // Llama al nuevo método en el DAO
        return await this.dao.updatePassword(userId, hashedPassword);
    }
}

module.exports = new UserRepository();