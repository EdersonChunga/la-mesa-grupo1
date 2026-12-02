const { randomUUID } = require('crypto');
const { getStoredMesas, storeMesas } = require('../utils/mesas.utils');
const tiempoReal = require('../services/tiempoReal.service');

const ESTADOS = ['activa', 'bloqueada', 'inactiva'];

// GET /mesas  (público, sin las inactivas salvo que lo pida el admin con ?todas=1)
exports.getMesas = async (req, res) => {
    let mesas = await getStoredMesas();
    if (!req.query.todas) mesas = mesas.filter((m) => m.estado !== 'inactiva');
    mesas.sort((a, b) => a.numero - b.numero);
    res.json({ mesas });
};

exports.getMesa = async (req, res) => {
    const mesas = await getStoredMesas();
    const mesa = mesas.find((m) => m.id === req.params.id);
    if (!mesa) return res.status(404).json({ message: 'Mesa no encontrada.' });
    res.json({ mesa });
};

exports.createMesa = async (req, res) => {
    const mesas = await getStoredMesas();
    const numero = Number(req.body.numero);
    const capacidad = Number(req.body.capacidad);
    if (!Number.isInteger(numero) || numero < 1) return res.status(400).json({ message: 'Número de mesa inválido.' });
    if (!Number.isInteger(capacidad) || capacidad < 1 || capacidad > 12) return res.status(400).json({ message: 'Capacidad entre 1 y 12.' });
    if (mesas.some((m) => m.numero === numero && m.estado !== 'inactiva')) return res.status(409).json({ message: `Ya existe la mesa ${numero}.` });

    const nueva = { id: randomUUID(), numero, capacidad, zona: req.body.zona || 'Salón', estado: 'activa' };
    await storeMesas([...mesas, nueva]);
    tiempoReal.notificar('mesa-creada');
    res.status(201).json({ message: 'Stored new table.', mesa: nueva });
};

exports.updateMesa = async (req, res) => {
    const mesas = await getStoredMesas();
    const index = mesas.findIndex((m) => m.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Mesa no encontrada.' });

    const mesa = { ...mesas[index] };
    if (req.body.capacidad !== undefined) {
        const c = Number(req.body.capacidad);
        if (!Number.isInteger(c) || c < 1 || c > 12) return res.status(400).json({ message: 'Capacidad entre 1 y 12.' });
        mesa.capacidad = c;
    }
    if (req.body.estado !== undefined) {
        if (!ESTADOS.includes(req.body.estado)) return res.status(400).json({ message: 'Estado no válido.' });
        mesa.estado = req.body.estado;
    }
    if (req.body.zona !== undefined) mesa.zona = String(req.body.zona);

    mesas[index] = mesa;
    await storeMesas(mesas);
    tiempoReal.notificar('mesa-actualizada');
    res.json({ message: 'Table updated.', mesa });
};

// DELETE /mesas/:id -> borrado lógico (estado "inactiva")
exports.deleteMesa = async (req, res) => {
    const mesas = await getStoredMesas();
    const index = mesas.findIndex((m) => m.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Mesa no encontrada.' });
    mesas[index] = { ...mesas[index], estado: 'inactiva' };
    await storeMesas(mesas);
    tiempoReal.notificar('mesa-eliminada');
    res.status(204).send();
};
