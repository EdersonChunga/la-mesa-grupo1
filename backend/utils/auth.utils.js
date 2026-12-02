
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');

const usersPath = path.join(__dirname, '../data/users.json');

// Leer usuarios
const getUsers = () => {
    const data = fs.readFileSync(usersPath, 'utf8');
    return JSON.parse(data);
};

// Guardar usuarios
const saveUsers = (users) => {
    fs.writeFileSync(
        usersPath,
        JSON.stringify(users, null, 2),
        'utf8'
    );
};

// Buscar usuario por email
const findUserByEmail = (email) => {
    const users = getUsers();

    return users.find(
        user => user.email === email.toLowerCase().trim()
    );
};

// Registrar usuario
const createUser = (name, email, password) => {
    const users = getUsers();

    const newUser = {
        id: randomUUID(),
        name,
        email: email.toLowerCase().trim(),
        password: bcrypt.hashSync(password, 10),
        role: 'user',
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    return newUser;
};

// Verificar contraseña
const verifyPassword = (password, hashedPassword) => {
    return bcrypt.compareSync(password, hashedPassword);
};

// Generar JWT
const generateToken = (user) => {
    return jwt.sign(
        {
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            subject: user.id,
            expiresIn: process.env.JWT_EXPIRES_IN || '15m',
            algorithm: 'HS256'
        }
    );
};

module.exports = {
    getUsers,
    saveUsers,
    findUserByEmail,
    createUser,
    verifyPassword,
    generateToken
};
