const express = require("express");
const router = express.Router();

const ordersController = require("../controllers/orders.controller");

const authMiddleware = require('../middleware/auth.middleware');
const authorizeMiddleware = require('../middleware/authorize.middleware');
const customersController = require("../controllers/customers.controller");

// Consultar productos: cualquier usuario autenticado
router.get(
    '/',
    authMiddleware,
    ordersController.getOrders
);

// Consultar producto por id: cualquier usuario autenticado
router.get(
    '/:id',
    authMiddleware,
    ordersController.getOrder
);

// Crear productos: solo administradores
router.post(
    '/',
    authMiddleware,
    authorizeMiddleware('admin'),
    ordersController.createOrder
);

// Actualizar productos: solo administradores
router.put(
    '/:id',
    authMiddleware,
    authorizeMiddleware('admin'),
    ordersController.updateOrder
);

// Eliminar productos: solo administradores
router.delete(
    '/:id',
    authMiddleware,
    authorizeMiddleware('admin'),
    ordersController.deleteOrder
);

module.exports = router;