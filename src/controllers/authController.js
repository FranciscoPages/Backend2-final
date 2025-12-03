const UserService = require('../services/userService'); 
const UserDTO = require('../dto/UserDTO'); 


const register = async (req, res) => {
  try {
    const newUser = await UserService.registerUser(req.body); 
    
    const userDTO = new UserDTO(newUser);

    res.status(201).json({ message: 'Usuario registrado correctamente', user: userDTO });
  } catch (error) {
    if (error.message.includes('User already exists')) {
        return res.status(409).json({ error: 'El email ya está en uso' });
    }
    console.error(error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
};

const login = async (req, res) => {
  try {
    const { token, user } = await UserService.loginUser(req.body.email, req.body.password); 
    
    const userDTO = new UserDTO(user);
    
    res.json({ message: 'Login exitoso', token, user: userDTO });
  } catch (error) {
    if (error.message.includes('Invalid credentials')) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
    }
    console.error(error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};

module.exports = { register, login }; 