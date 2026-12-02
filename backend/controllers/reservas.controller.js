const { randomUUID } = require('crypto');
const { getStoredReservas, storeReservas, conBloqueo } = require('../utils/reservas.utils');
const { getStoredMesas } = require('../utils/mesas.utils');
const {
    HORARIOS, TODAS_LAS_HORAS, hayConflicto, mesasLibres, estaActiva, aMinutos
} = require('../utils/conflictos.utils');
const tiempoReal = require('../services/tiempoReal.service');

const ESTADOS = ['confirmada', 'pendiente', 'cancelada'];
const MAX_PERSONAS = 8;

const hoyISO = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};

const esAdmin = (req) => req.user?.role === 'admin';
const esDuenio = (req, reserva) => reserva.userId === req.user?.id;

// Otras horas del mismo día que todavía tienen mesa, de la más cercana a la más lejana
function horasAlternativas({ fecha, hora, personas }, mesas, reservas) {
    return TODAS_LAS_HORAS
        .filter((h) => h !== hora && mesasLibres({ fecha, hora: h, personas }, mesas, reservas).length > 0)
        .sort((a, b) => Math.abs(aMinutos(a) - aMinutos(hora)) - Math.abs(aMinutos(b) - aMinutos(hora)))
        .slice(0, 4);
}

function generarCodigo(reservas) {
    const usados = new Set(reservas.map((r) => r.codigo));
    let codigo;
    do {
        codigo = 'RSV-' + Math.floor(1000 + Math.random() * 9000);
    } while (usados.has(codigo));
    return codigo;
}

// Valida y normaliza los datos que llegan del formulario
function validar(body, { esAdministrador, parcial = false } = {}) {
    const errores = {};
    const datos = {};

    if (!parcial || body.fecha !== undefined) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(body.fecha || '')) errores.fecha = 'Fecha inválida (AAAA-MM-DD).';
        else if (!esAdministrador && body.fecha < hoyISO()) errores.fecha = 'No puedes reservar en una fecha pasada.';
        else datos.fecha = body.fecha;
    }
    if (!parcial || body.hora !== undefined) {
        if (!TODAS_LAS_HORAS.includes(body.hora)) errores.hora = 'Elige un horario de atención válido.';
        else datos.hora = body.hora;
    }
    if (!parcial || body.personas !== undefined) {
        const p = Number(body.personas);
        if (!Number.isInteger(p) || p < 1 || p > MAX_PERSONAS) errores.personas = `Entre 1 y ${MAX_PERSONAS} personas.`;
        else datos.personas = p;
    }

    const cliente = body.cliente || {};
    if (!parcial || body.cliente !== undefined) {
        const nombre = String(cliente.nombre || '').trim();
        const telefono = String(cliente.telefono || '').replace(/\s/g, '');
        const correo = String(cliente.correo || '').trim();
        if (nombre.length < 3) errores.nombre = 'Ingresa el nombre completo.';
        if (!/^9\d{8}$/.test(telefono)) errores.telefono = 'El teléfono debe tener 9 dígitos y empezar con 9.';
        if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) errores.correo = 'Correo no válido.';
        datos.cliente = { nombre, telefono, correo };
    }

    if (body.comentario !== undefined) datos.comentario = String(body.comentario).slice(0, 200);

    if (esAdministrador) {
        if (body.mesaId !== undefined && body.mesaId !== '') datos.mesaId = String(body.mesaId);
        if (body.estado !== undefined) {
            if (!ESTADOS.includes(body.estado)) errores.estado = 'Estado no válido.';
            else datos.estado = body.estado;
        }
    }

    return { errores, datos, ok: Object.keys(errores).length === 0 };
}

// GET /reservas/stream  (público, SSE)
exports.stream = (req, res) => tiempoReal.suscribir(req, res);

// GET /reservas/disponibilidad?fecha=2026-12-05&personas=4  (público)
exports.getDisponibilidad = async (req, res) => {
    const { fecha } = req.query;
    const personas = Number(req.query.personas) || 2;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) {
        return res.status(400).json({ message: 'Fecha inválida' });
    }
    const [reservas, mesas] = await Promise.all([getStoredReservas(), getStoredMesas()]);
    const pasado = fecha < hoyISO();

    const turnos = Object.entries(HORARIOS).map(([turno, horas]) => ({
        turno,
        horarios: horas.map((hora) => {
            const libres = pasado ? [] : mesasLibres({ fecha, hora, personas }, mesas, reservas);
            const reservadas = reservas.filter((r) => estaActiva(r) && r.fecha === fecha && r.hora === hora).length;
            return { hora, libre: libres.length > 0, mesasLibres: libres.length, reservadas };
        })
    }));

    res.json({ disponibilidad: { fecha, personas, turnos } });
};

// GET /reservas/resumen?mes=2026-12  (público) -> reservas por día y días llenos
exports.getResumen = async (req, res) => {
    const mes = req.query.mes;
    if (!/^\d{4}-\d{2}$/.test(mes || '')) return res.status(400).json({ message: 'Mes inválido' });

    const [reservas, mesas] = await Promise.all([getStoredReservas(), getStoredMesas()]);
    const [anio, m] = mes.split('-').map(Number);
    const diasDelMes = new Date(anio, m, 0).getDate();
    const dias = {};

    for (let d = 1; d <= diasDelMes; d++) {
        const fecha = `${mes}-${String(d).padStart(2, '0')}`;
        const delDia = reservas.filter((r) => r.fecha === fecha && estaActiva(r));
        const lleno = TODAS_LAS_HORAS.every((hora) => mesasLibres({ fecha, hora, personas: 1 }, mesas, reservas).length === 0);
        dias[fecha] = { reservas: delDia.length, personas: delDia.reduce((s, r) => s + r.personas, 0), lleno };
    }
    res.json({ resumen: { mes, dias } });
};

// GET /reservas  -> admin: todas (con filtros) | cliente: solo las suyas
exports.getReservas = async (req, res) => {
    let reservas = await getStoredReservas();

    if (!esAdmin(req)) {
        reservas = reservas.filter((r) => esDuenio(req, r));
    } else {
        const { fecha, estado, q } = req.query;
        if (fecha) reservas = reservas.filter((r) => r.fecha === fecha);
        if (estado) reservas = reservas.filter((r) => r.estado === estado);
        if (q) {
            const texto = q.toLowerCase().replace(/\s/g, '');
            reservas = reservas.filter((r) =>
                r.cliente.nombre.toLowerCase().replace(/\s/g, '').includes(texto) ||
                r.cliente.telefono.includes(texto) ||
                r.codigo.toLowerCase().includes(texto));
        }
    }

    reservas.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    res.json({ reservas });
};

// GET /reservas/:id
exports.getReserva = async (req, res) => {
    const reservas = await getStoredReservas();
    const reserva = reservas.find((r) => r.id === req.params.id);
    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada.' });
    if (!esAdmin(req) && !esDuenio(req, reserva)) return res.status(403).json({ message: 'You do not have permission' });
    res.json({ reserva });
};

// POST /reservas
exports.createReserva = async (req, res) => {
    const admin = esAdmin(req);
    const { ok, errores, datos } = validar(req.body, { esAdministrador: admin });
    if (!ok) return res.status(400).json({ message: 'Revisa los datos de la reserva.', errores });

    const [reservas, mesas] = await Promise.all([getStoredReservas(), getStoredMesas()]);
    const libres = mesasLibres(datos, mesas, reservas);

    let mesaId = datos.mesaId;
    if (mesaId) {
        const mesa = mesas.find((m) => m.id === mesaId);
        if (!mesa || mesa.estado !== 'activa') return res.status(400).json({ message: 'La mesa no está disponible.', errores: { mesaId: 'Mesa no disponible.' } });
        const choque = hayConflicto({ ...datos, mesaId }, reservas);
        if (choque) {
            return res.status(409).json({
                message: `La mesa ${mesa.numero} ya tiene reserva a las ${choque.hora}.`,
                errores: { mesaId: 'Conflicto de horario' },
                sugerencias: libres.map((m) => ({ id: m.id, numero: m.numero, capacidad: m.capacidad }))
            });
        }
    } else {
        if (libres.length === 0) {
            const alternativas = horasAlternativas(datos, mesas, reservas);
            return res.status(409).json({
                message: `El ${datos.fecha} a las ${datos.hora} ya está reservado: no quedan mesas para ${datos.personas} ${datos.personas === 1 ? 'persona' : 'personas'}.`
                    + (alternativas.length ? ` Horas libres ese día: ${alternativas.join(', ')}.` : ' Ese día ya no quedan horas libres.'),
                errores: { hora: 'Horario reservado' },
                sugerencias: [],
                horasAlternativas: alternativas
            });
        }
        mesaId = libres[0].id; // la mesa más pequeña que alcanza
    }

    const ahora = new Date().toISOString();
    const nueva = {
        id: randomUUID(),
        codigo: generarCodigo(reservas),
        fecha: datos.fecha,
        hora: datos.hora,
        personas: datos.personas,
        mesaId,
        cliente: datos.cliente,
        comentario: datos.comentario || '',
        estado: datos.estado || 'confirmada',
        activo: true,
        origen: admin ? 'admin' : 'web',
        userId: admin ? null : req.user.id,
        creadaEn: ahora,
        actualizadaEn: ahora
    };

    await storeReservas([nueva, ...reservas]);
    tiempoReal.notificar('reserva-creada', { fecha: nueva.fecha });

    res.status(201).json({ message: 'Stored new reservation.', reserva: nueva });
};

// PUT /reservas/:id  (solo admin)
exports.updateReserva = async (req, res) => {
    const [reservas, mesas] = await Promise.all([getStoredReservas(), getStoredMesas()]);
    const index = reservas.findIndex((r) => r.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Reserva no encontrada.' });

    const { ok, errores, datos } = validar(req.body, { esAdministrador: true, parcial: true });
    if (!ok) return res.status(400).json({ message: 'Revisa los datos de la reserva.', errores });

    const actualizada = { ...reservas[index], ...datos };
    if (datos.estado && datos.estado !== 'cancelada') actualizada.activo = true;

    if (actualizada.estado !== 'cancelada') {
        const choque = hayConflicto(actualizada, reservas);
        if (choque) {
            const mesa = mesas.find((m) => m.id === actualizada.mesaId);
            return res.status(409).json({
                message: `La mesa ${mesa?.numero} ya tiene reserva a las ${choque.hora}.`,
                errores: { mesaId: 'Conflicto de horario' },
                sugerencias: mesasLibres({ ...actualizada, excluirId: actualizada.id }, mesas, reservas)
                    .map((m) => ({ id: m.id, numero: m.numero, capacidad: m.capacidad }))
            });
        }
    }

    actualizada.actualizadaEn = new Date().toISOString();
    reservas[index] = actualizada;
    await storeReservas(reservas);
    tiempoReal.notificar('reserva-actualizada', { fecha: actualizada.fecha });

    res.json({ message: 'Reservation updated.', reserva: actualizada });
};

// DELETE /reservas/:id  -> BORRADO LÓGICO: la reserva no se elimina, se marca como cancelada
exports.deleteReserva = async (req, res) => {
    const reservas = await getStoredReservas();
    const index = reservas.findIndex((r) => r.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: 'Reserva no encontrada.' });

    const reserva = reservas[index];
    if (!esAdmin(req) && !esDuenio(req, reserva)) return res.status(403).json({ message: 'You do not have permission' });

    reservas[index] = {
        ...reserva,
        estado: 'cancelada',
        activo: false,
        canceladaEn: new Date().toISOString(),
        canceladaPor: req.user.role
    };
    await storeReservas(reservas);
    tiempoReal.notificar('reserva-cancelada', { fecha: reserva.fecha });

    res.status(204).send();
};

// Crear, editar y cancelar pasan por la cola: nunca se validan dos a la vez sobre el mismo archivo
for (const nombre of ['createReserva', 'updateReserva', 'deleteReserva']) {
    const original = exports[nombre];
    exports[nombre] = (req, res) => conBloqueo(() => original(req, res));
}

exports._validar = validar; // exportado para pruebas
