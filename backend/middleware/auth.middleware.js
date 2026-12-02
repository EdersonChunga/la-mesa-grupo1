
const jwt = require('jsonwebtoken');
const { findUserByEmail } = require('../utils/auth.utils');

const authMiddleware = (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        // Verificar encabezado Authorization
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                message: 'Access token required'
            });
        }

        // Extraer token
        const token = authHeader.split(' ')[1];

        // Verificar firma y expiración
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        );

        // Buscar usuario actual
        const user = findUserByEmail(decoded.email);

        if (!user || user.id !== decoded.sub || user.role !== decoded.role) {
            return res.status(401).json({
                message: 'Invalid authentication'
            });
        }

        // Adjuntar identidad a la solicitud
        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();

    } catch (error) {

        if (
            error.name === 'TokenExpiredError' ||
            error.name === 'JsonWebTokenError' ||
            error.name === 'NotBeforeError'
        ) {
            return res.status(401).json({
                message: 'Invalid or expired token'
            });
        }

        return res.status(500).json({
            message: 'Authentication error'
        });
    }
};

module.exports = authMiddleware;
