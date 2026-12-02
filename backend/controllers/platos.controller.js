// Módulo CARTA (platos). Réplica del controlador de productos del curso (products.controller.js)
// con validación de datos, porque la carta la ve cualquier cliente.
const md5 = require("blueimp-md5");
const { getStoredPlatos, storePlatos } = require("../utils/platos.utils");
const tiempoReal = require('../services/tiempoReal.service');

const CATEGORIAS = ['entradas', 'fondos', 'postres', 'bebidas'];

function validar(body, parcial = false) {
    const errores = {};
    const datos = {};
    if (!parcial || body.nombre !== undefined) {
        const nombre = String(body.nombre || '').trim();
        if (nombre.length < 3) errores.nombre = 'El nombre debe tener al menos 3 letras.';
        else datos.nombre = nombre;
    }
    if (!parcial || body.categoria !== undefined) {
        if (!CATEGORIAS.includes(body.categoria)) errores.categoria = `Categoría: ${CATEGORIAS.join(', ')}.`;
        else datos.categoria = body.categoria;
    }
    if (!parcial || body.precio !== undefined) {
        const precio = Number(body.precio);
        if (!Number.isFinite(precio) || precio <= 0) errores.precio = 'El precio debe ser mayor que 0.';
        else datos.precio = Math.round(precio * 100) / 100;
    }
    if (body.descripcion !== undefined) datos.descripcion = String(body.descripcion).slice(0, 160);
    if (body.imagen !== undefined) datos.imagen = String(body.imagen);
    if (body.etiquetas !== undefined) datos.etiquetas = Array.isArray(body.etiquetas) ? body.etiquetas.map(String) : String(body.etiquetas).split(',').map((e) => e.trim()).filter(Boolean);
    if (body.disponible !== undefined) datos.disponible = body.disponible === true || body.disponible === 'true';
    return { ok: Object.keys(errores).length === 0, errores, datos };
}

// GET /platos  (?categoria=&q=&todos=1)
exports.getPlatos = async (req, res) => {
    let platos = await getStoredPlatos();
    if (!req.query.todos) platos = platos.filter((p) => p.disponible !== false);
    if (req.query.categoria) platos = platos.filter((p) => p.categoria === req.query.categoria);
    if (req.query.q) {
        const q = String(req.query.q).toLowerCase();
        platos = platos.filter((p) => `${p.nombre} ${p.descripcion}`.toLowerCase().includes(q));
    }
    res.json({ platos });
};

// GET /platos/:id
exports.getPlato = async (req, res) => {
    const platos = await getStoredPlatos();
    const plato = platos.find(p => p.id === req.params.id);
    if (!plato) return res.status(404).json({ message: 'Plato no encontrado.' });
    res.json({ plato });
};

// POST /platos  (admin)
exports.createPlato = async (req, res) => {
    const { ok, errores, datos } = validar(req.body);
    if (!ok) return res.status(400).json({ message: 'Revisa los datos del plato.', errores });
    const platos = await getStoredPlatos();

    const newPlato = {
        id: md5(datos.nombre + Date.now()),
        descripcion: '', imagen: '', etiquetas: [], disponible: true,
        ...datos
    };

    await storePlatos([newPlato, ...platos]);
    tiempoReal.notificar('carta-cambiada', { id: newPlato.id });

    res.status(201).json({
        message: "Stored new dish.",
        plato: newPlato
    });
};

// PUT /platos/:id  (admin)
exports.updatePlato = async (req, res) => {
    const platosData = await getStoredPlatos();
    const platoIndex = platosData.findIndex(item => item.id === req.params.id);
    if (platoIndex === -1) return res.status(404).json({ message: 'Plato no encontrado.' });

    const { ok, errores, datos } = validar(req.body, true);
    if (!ok) return res.status(400).json({ message: 'Revisa los datos del plato.', errores });

    const plato = { ...platosData[platoIndex], ...datos };
    platosData[platoIndex] = plato;

    await storePlatos(platosData);
    tiempoReal.notificar('carta-cambiada', { id: plato.id });
    res.json({ message: 'Dish updated.', plato });
};

// DELETE /platos/:id  (admin)
exports.deletePlato = async (req, res) => {
    const platosData = await getStoredPlatos();
    if (!platosData.some(item => item.id === req.params.id)) return res.status(404).json({ message: 'Plato no encontrado.' });
    const platos = platosData
        .filter(item => item.id !== req.params.id);
    await storePlatos(platos);
    tiempoReal.notificar('carta-cambiada', { id: req.params.id });
    res.status(204).send();
};
