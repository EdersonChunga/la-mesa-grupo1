const express = require("express");
const router = express.Router();

// Módulo CARTA: misma estructura que routes/products.routes.js del curso
const platosController = require("../controllers/platos.controller");

const authMiddleware = require('../middleware/auth.middleware');
const authorizeMiddleware = require('../middleware/authorize.middleware');

/**
 * @openapi
 * /platos:
 *   get:
 *     summary: Carta del restaurante
 *     description: Lista los platos disponibles. Filtros opcionales por categoría y texto.
 *     tags: [Platos]
 *     parameters:
 *       - { in: query, name: categoria, schema: { type: string, enum: [entradas, fondos, postres, bebidas] } }
 *       - { in: query, name: q, schema: { type: string, example: ceviche } }
 *       - { in: query, name: todos, schema: { type: integer, example: 1 }, description: Incluye los no disponibles (panel) }
 *     responses:
 *       200: { description: Lista de platos }
 *   post:
 *     summary: Crear un plato (solo administradores)
 *     tags: [Platos]
 *     security: [ { bearerAuth: [] } ]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre, categoria, precio]
 *             properties:
 *               nombre: { type: string, example: Arroz con mariscos }
 *               categoria: { type: string, example: fondos }
 *               precio: { type: number, example: 52 }
 *               descripcion: { type: string }
 *               etiquetas: { type: array, items: { type: string } }
 *     responses:
 *       201: { description: Plato creado }
 *       400: { description: Datos inválidos }
 *       401: { description: Sin token }
 *       403: { description: No es administrador }
 * /platos/{id}:
 *   get:
 *     summary: Detalle de un plato
 *     tags: [Platos]
 *     parameters: [ { in: path, name: id, required: true, schema: { type: string } } ]
 *     responses:
 *       200: { description: Plato }
 *       404: { description: No existe }
 *   put:
 *     summary: Editar un plato (solo administradores)
 *     tags: [Platos]
 *     security: [ { bearerAuth: [] } ]
 *     parameters: [ { in: path, name: id, required: true, schema: { type: string } } ]
 *     responses:
 *       200: { description: Plato actualizado }
 *   delete:
 *     summary: Eliminar un plato (solo administradores)
 *     tags: [Platos]
 *     security: [ { bearerAuth: [] } ]
 *     parameters: [ { in: path, name: id, required: true, schema: { type: string } } ]
 *     responses:
 *       204: { description: Eliminado }
 */

// Consultar la carta: público (la ve cualquier visitante, a diferencia de /products)
router.get('/', platosController.getPlatos);

// Consultar un plato por id: público
router.get('/:id', platosController.getPlato);

// Crear platos: solo administradores
router.post(
    '/',
    authMiddleware,
    authorizeMiddleware('admin'),
    platosController.createPlato
);

// Actualizar platos: solo administradores
router.put(
    '/:id',
    authMiddleware,
    authorizeMiddleware('admin'),
    platosController.updatePlato
);

// Eliminar platos: solo administradores
router.delete(
    '/:id',
    authMiddleware,
    authorizeMiddleware('admin'),
    platosController.deletePlato
);

module.exports = router;
