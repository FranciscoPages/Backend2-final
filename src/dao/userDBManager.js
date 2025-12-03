const UserModel = require('./models/userModel'); // Importa el esquema Mongoose

class UserDBManager {
    async findOne(query) {
        return await UserModel.findOne(query).lean();
    }

    async create(userData) {
        // Mongoose crea un nuevo documento
        const newUser = new UserModel(userData); 
        return await newUser.save();
    }
    
    async findById(id) {
        return await UserModel.findById(id).lean();
    }

    async updateToken(userId, token, expiration) {
        return await UserModel.findByIdAndUpdate(
            userId,
            { resetToken: token, resetTokenExpiration: expiration },
            { new: true } // Devuelve el documento actualizado
        );
    }

    async findByResetToken(token) {
        // Busca el token Y que no haya expirado aún ($gt: Greater Than)
        return await UserModel.findOne({
            resetToken: token,
            resetTokenExpiration: { $gt: new Date() } 
        }).lean();
    }

    async updatePassword(userId, hashedPassword) {
        return await UserModel.findByIdAndUpdate(
            userId,
            { 
                password: hashedPassword,
                resetToken: null, // Limpiamos el token después de usarlo
                resetTokenExpiration: null // Limpiamos la expiración
            },
            { new: true }
        );
    }

}

module.exports = new UserDBManager();