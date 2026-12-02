const express = require('express');
const router = express.Router();

const reservasController = require('../controllers/reservas.controller');

const authMiddleware = require('../middleware/auth.middleware');
const authorizeMiddleware = require('../middleware/authorize.middleware');

/**
 * @openapi
 * /reservas/stream:
 *   get:
 *     summary: Canal de tiempo real (Server-Sent Events)
 *     description: Envía un evento "cambio" cada vez que se crea, edita o cancela una reserva o una mesa.
 *     tags: [Reservas]
 *     responses:
 *       200:
 *         description: Conexión abierta (text/event-stream).
 */
router.get('/stream', reservasController.stream);

/**
 * @openapi
 * /reservas/disponibilidad:
 *   get:
 *     summary: Horarios disponibles de un día
 *     tags: [Reservas]
 *     parameters:
 *       - { in: query, name: fecha, required: true, schema: { type: string, example: '2026-12-05' } }
 *       - { in: query, name: personas, schema: { type: integer, example: 4 } }
 *     responses:
 *       200: { description: Turnos de almuerzo y cena con los horarios libres u ocupados. }
 */
router.get('/disponibilidad', reservasController.getDisponibilidad);

/**
 * @openapi
 * /reservas/resumen:
 *   get:
 *     summary: Reservas por día de un mes y días llenos
 *     tags: [Reservas]
 *     parameters:
 *       - { in: query, name: mes, required: true, schema: { type: string, example: '2026-12' } }
 *     responses:
 *       200: { description: Cantidad de reservas por día. }
 */
router.get('/resumen', reservasController.getResumen);

/**
 * @openapi
 * /reservas:
 *   get:
 *     summary: Listar reservas
 *     description: El administrador ve todas (filtros fecha, estado, q). El cliente solo ve las suyas.
 *     tags: [Reservas]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: fecha, schema: { type: string } }
 *       - { in: query, name: estado, schema: { type: string, enum: [confirmada, pendiente, cancelada] } }
 *       - { in: query, name: q, schema: { type: string }, description: Nombre, teléfono o código }
 *     responses:
 *       200: { description: Listado de reservas. }
 *       401: { description: Falta el token. }
 *   post:
 *     summary: Crear una reserva
 *     description: Valida que la mesa no tenga otra reserva en ese horario (409 si hay conflicto).
 *     tags: [Reservas]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           example:
 *             fecha: '2026-12-05'
 *             hora: '20:30'
 *             personas: 4
 *             cliente: { nombre: 'Ana Pérez', telefono: '987654321', correo: 'ana@correo.com' }
 *             comentario: 'Cumpleaños'
 *     responses:
 *       201: { description: Reserva creada con su código. }
 *       400: { description: Datos inválidos. }
 *       409: { description: Conflicto de horario, incluye mesas sugeridas. }
 */
router.get('/', authMiddleware, reservasController.getReservas);
router.post('/', authMiddleware, reservasController.createReserva);

/**
 * @openapi
 * /reservas/{id}:
 *   get:
 *     summary: Obtener una reserva
 *     tags: [Reservas]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: Reserva encontrada. }
 *       404: { description: No existe. }
 *   put:
 *     summary: Editar una reserva (solo admin)
 *     tags: [Reservas]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       200: { description: Reserva actualizada. }
 *       409: { description: Conflicto de horario. }
 *   delete:
 *     summary: Cancelar una reserva (borrado lógico)
 *     description: No elimina el registro; cambia su estado a "cancelada".
 *     tags: [Reservas]
 *     security: [{ bearerAuth: [] }]
 *     parameters: [{ in: path, name: id, required: true, schema: { type: string } }]
 *     responses:
 *       204: { description: Reserva cancelada. }
 */
router.get('/:id', authMiddleware, reservasController.getReserva);
router.put('/:id', authMiddleware, authorizeMiddleware('admin'), reservasController.updateReserva);
router.delete('/:id', authMiddleware, reservasController.deleteReserva);

module.exports = router;
