// Reglas de negocio de las reservas (las mismas que usa el frontend en src/utils/conflictos.js)

const DURACION = 90; // minutos que dura una reserva

const HORARIOS = {
    almuerzo: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30'],
    cena: ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30']
};
const TODAS_LAS_HORAS = [...HORARIOS.almuerzo, ...HORARIOS.cena];

const aMinutos = (hora) => {
    const [h, m] = String(hora).split(':').map(Number);
    return h * 60 + m;
};

const aHora = (minutos) =>
    `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

const estaActiva = (r) => r.estado !== 'cancelada';

// Dos reservas chocan si son de la misma mesa, el mismo día y sus horarios se cruzan
function hayConflicto(nueva, reservas) {
    const inicio = aMinutos(nueva.hora);
    const fin = inicio + DURACION;
    return reservas.find((r) =>
        r.id !== nueva.id &&
        estaActiva(r) &&
        r.fecha === nueva.fecha &&
        String(r.mesaId) === String(nueva.mesaId) &&
        inicio < aMinutos(r.hora) + DURACION &&
        aMinutos(r.hora) < fin
    ) || null;
}

// Mesas activas, con capacidad suficiente y sin choque en ese horario
function mesasLibres({ fecha, hora, personas = 1, excluirId }, mesas, reservas) {
    return mesas
        .filter((m) => m.estado === 'activa' && Number(m.capacidad) >= Number(personas))
        .filter((m) => !hayConflicto({ id: excluirId, fecha, hora, mesaId: m.id }, reservas))
        .sort((a, b) => a.capacidad - b.capacidad || a.numero - b.numero);
}

module.exports = { DURACION, HORARIOS, TODAS_LAS_HORAS, aMinutos, aHora, hayConflicto, mesasLibres, estaActiva };
