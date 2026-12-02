
const authorizeMiddleware = (...allowedRoles) => {

    return (req, res, next) => {

        // Verificar que exista un usuario autenticado
        if (!req.user) {
            return res.status(401).json({
                message: 'Authentication required'
            });
        }

        // Verificar permisos
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'You do not have permission'
            });
        }

        next();
    };
};

module.exports = authorizeMiddleware;
