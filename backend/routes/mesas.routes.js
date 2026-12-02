const express = require('express');
const router = express.Router();

const mesasController = require('../controllers/mesas.controller');

const authMiddleware = require('../middleware/auth.middleware');
const authorizeMiddleware = require('../middleware/authorize.middleware');

/**
 * @openapi
 * /mesas:
 *   get:
 *     summary: Listar mesas
 *     tags: [Mesas]
 *     responses:
 *       200: { description: Mesas del restaurante con su capacidad y estado. }
 *   post:
 *     summary: Crear mesa (solo admin)
 *     tags: [Mesas]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       content:
 *         application/json:
 *           example: { numero: 9, capacidad: 4, zona: 'Terraza' }
 *     responses:
 *       201: { description: Mesa creada. }
 */
router.get('/', mesasController.getMesas);
router.post('/', authMiddleware, authorizeMiddleware('admin'), mesasController.createMesa);

/**
 * @openapi
 * /mesas/{id}:
 *   put:
 *     summary: Editar mesa (capacidad, zona o estado activa/bloqueada)
 *     tags: [Mesas]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: Mesa actualizada. }
 *   delete:
 *     summary: Dar de baja una mesa (borrado lógico)
 *     tags: [Mesas]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       204: { description: Mesa marcada como inactiva. }
 */
router.get('/:id', mesasController.getMesa);
router.put('/:id', authMiddleware, authorizeMiddleware('admin'), mesasController.updateMesa);
router.delete('/:id', authMiddleware, authorizeMiddleware('admin'), mesasController.deleteMesa);

module.exports = router;
