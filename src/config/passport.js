const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const User = require('../dao/models/userModel');
const bcrypt = require('bcrypt');

const { JWT_SECRET } = process.env;

if (!JWT_SECRET) throw new Error('Falta JWT_SECRET en .env');

const createHash = (password) => bcrypt.hashSync(password, bcrypt.genSaltSync(10)); 

const cookieExtractor = (req) => {
    let token = null;
    if (req && req.cookies) {
        token = req.cookies['coderCookieToken']; 
    }
    return token;
};

const initializePassport = () => {
    passport.use('register', new LocalStrategy(
        { passReqToCallback: true, usernameField: 'email' }, // passReqToCallback es CLAVE para acceder a otros campos (req.body)
        async (req, email, password, done) => {
            try {
                const user = await User.findOne({ email });
                if (user) return done(null, false, { message: 'El usuario ya existe' });

                const newUser = {
                    first_name: req.body.first_name, // Suponiendo que viene en req.body
                    last_name: req.body.last_name, 
                    email,
                    password: createHash(password), // Hashear la contraseña
                    role: 'user' 
                };
                const result = await User.create(newUser);
                return done(null, result.toObject());
            } catch (err) {
                return done(err);
            }
        }
    ));
    passport.use('login', new LocalStrategy( // ¡CAMBIO DE NOMBRE AQUÍ!
        { usernameField: 'email', passwordField: 'password', session: false },
        async (email, password, done) => {
            try {
                const user = await User.findOne({ email });
                if (!user) return done(null, false, { message: 'Usuario no encontrado' });

                const isValid = bcrypt.compareSync(password, user.password);
                if (!isValid) return done(null, false, { message: 'Contraseña incorrecta' });

                const safeUser = user.toObject();
                delete safeUser.password;
                return done(null, safeUser);
            } catch (err) {
                return done(err);
            }
        }
    ));
    const opts = {
        jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]), // ¡CAMBIO CLAVE AQUÍ!
        secretOrKey: JWT_SECRET
    };

    passport.use('jwt', new JwtStrategy(opts, async (jwt_payload, done) => {
        try {
            const user = await User.findById(jwt_payload.id).select('-password'); 
            if (user) return done(null, user);
            return done(null, false, { message: 'Token inválido' });
        } catch (err) {
            return done(err, false);
        }
    }));
};

module.exports = initializePassport;