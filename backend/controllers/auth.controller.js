// El endpoint de registro siempre crea usuarios con rol user, independientemente de lo que el cliente envíe en el JSON.
const {
    findUserByEmail,
    createUser,
    verifyPassword,
    generateToken
} = require('../utils/auth.utils');

// POST /auth/register
const register = (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validar campos
        if (!name || !email || !password) {
            return res.status(400).json({
                message: 'Name, email and password are required'
            });
        }

        if (typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string') {
            return res.status(400).json({
                message: 'Invalid input types'
            });
        }

        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({
                message: 'Password must contain between 8 and 72 characters'
            });
        }

        // Verificar si el usuario existe
        const existingUser = findUserByEmail(email);

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            });
        }

        // Crear usuario
        const user = createUser(name.trim(), email, password);

        return res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error registering user'
        });
    }
};

// POST /auth/login
const login = (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        // Buscar usuario
        const user = findUserByEmail(email);

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Verificar contraseña
        const passwordValid = verifyPassword(
            password,
            user.password
        );

        if (!passwordValid) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Generar JWT
        const token = generateToken(user);

        return res.status(200).json({
            message: 'Login successful',
            token,
            tokenType: 'Bearer',
            expiresIn: process.env.JWT_EXPIRES_IN || '15m',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error during login'
        });
    }
};

// GET /auth/profile
const profile = (req, res) => {
    return res.status(200).json({
        user: req.user
    });
};

module.exports = {
    register,
    login,
    profile
};
