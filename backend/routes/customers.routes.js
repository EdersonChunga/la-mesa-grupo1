const express = require("express");
const router = express.Router();

const customersController = require("../controllers/customers.controller");

const authMiddleware = require('../middleware/auth.middleware');
const authorizeMiddleware = require('../middleware/authorize.middleware');

// Consultar productos: cualquier usuario autenticado
router.get(
    '/',
    authMiddleware,
    customersController.getCustomers
);

// Consultar producto por id: cualquier usuario autenticado
router.get(
    '/:id',
    authMiddleware,
    customersController.getCustomer
);

// Crear productos: solo administradores
router.post(
    '/',
    authMiddleware,
    authorizeMiddleware('admin'),
    customersController.createCustomer
);

// Actualizar productos: solo administradores
router.put(
    '/:id',
    authMiddleware,
    authorizeMiddleware('admin'),
    customersController.updateCustomer
);

// Eliminar productos: solo administradores
router.delete(
    '/:id',
    authMiddleware,
    authorizeMiddleware('admin'),
    customersController.deleteCustomer
);

module.exports = router;