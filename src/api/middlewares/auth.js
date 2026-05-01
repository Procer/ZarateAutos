const jwt = require('jsonwebtoken');

/**
 * Middleware para autenticar tokens JWT y verificar roles.
 * @param {Array} roles - Lista de roles permitidos (opcional).
 */
const authenticateJWT = (roles = []) => {
    return (req, res, next) => {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            return res.status(401).json({ error: "Acceso denegado. No se proporcionó un token." });
        }

        const token = authHeader.split(' ')[1]; // Formato "Bearer TOKEN"

        jwt.verify(token, process.env.JWT_SECRET || 'zarate_secret_key_2024', (err, user) => {
            if (err) {
                return res.status(403).json({ error: "Token inválido o expirado." });
            }

            // Adjuntar datos del usuario a la request
            req.user = user;

            // Verificar Roles (Si se especificaron)
            if (roles.length > 0) {
                const userRole = (user.role || '').toUpperCase();
                const allowedRoles = roles.map(r => r.toUpperCase());
                
                if (!allowedRoles.includes(userRole)) {
                    return res.status(403).json({ 
                        error: `Acceso prohibido. Se requiere uno de los siguientes roles: ${roles.join(', ')}` 
                    });
                }
            }

            next();
        });
    };
};

module.exports = authenticateJWT;
