const authorizeRoles = (allowedRoles) => {
    return (req, res, next) => {
        // ... (código de verificación de roles)
        if (!req.user) {
            return res.status(401).json({ status: 'error', error: 'No autorizado: Usuario no autenticado.' });
        }

        const userRole = req.user.role;

        if (!allowedRoles.includes(userRole)) {
            // Error 403: Prohibido
            return res.status(403).json({ status: 'error', error: `Acceso denegado. Rol '${userRole}' no autorizado.` });
        }

        next();
    };
};

module.exports = { authorizeRoles };