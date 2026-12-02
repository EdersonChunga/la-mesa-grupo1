// Reglas de las reservas (las mismas que valida el backend en utils/conflictos.utils.js).
// Se usan en el formulario para avisar del conflicto ANTES de enviar.

export const DURACION = 90; // minutos por reserva

export const HORARIOS = {
  almuerzo: ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30'],
  cena: ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30'],
};
export const TODAS_LAS_HORAS = [...HORARIOS.almuerzo, ...HORARIOS.cena];

export const aMinutos = (hora) => {
  const [h, m] = String(hora).split(':').map(Number);
  return h * 60 + m;
};

export const aHora = (minutos) =>
  `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

export const finDeReserva = (hora) => aHora(aMinutos(hora) + DURACION);

export const estaActiva = (r) => r.estado !== 'cancelada';

/** Devuelve la reserva con la que choca (misma mesa, mismo día, horarios cruzados) o null. */
export function hayConflicto(nueva, reservas) {
  if (!nueva.fecha || !nueva.hora || !nueva.mesaId) return null;
  const inicio = aMinutos(nueva.hora);
  const fin = inicio + DURACION;
  return (
    reservas.find(
      (r) =>
        r.id !== nueva.id &&
        estaActiva(r) &&
        r.fecha === nueva.fecha &&
        String(r.mesaId) === String(nueva.mesaId) &&
        inicio < aMinutos(r.hora) + DURACION &&
        aMinutos(r.hora) < fin,
    ) || null
  );
}

/** Mesas activas con capacidad suficiente y sin choque, de la más pequeña a la más grande. */
export function mesasLibres({ fecha, hora, personas = 1, excluirId }, mesas, reservas) {
  return mesas
    .filter((m) => m.estado === 'activa' && Number(m.capacidad) >= Number(personas))
    .filter((m) => !hayConflicto({ id: excluirId, fecha, hora, mesaId: m.id }, reservas))
    .sort((a, b) => a.capacidad - b.capacidad || a.numero - b.numero);
}

/** Estado de una mesa en un momento dado: ocupada, próxima reserva o libre. */
export function estadoMesaAhora(mesa, reservasDelDia, minutosAhora) {
  if (mesa.estado === 'bloqueada') return { tipo: 'bloqueada' };
  const activas = reservasDelDia
    .filter((r) => String(r.mesaId) === String(mesa.id) && estaActiva(r))
    .sort((a, b) => aMinutos(a.hora) - aMinutos(b.hora));
  const actual = activas.find((r) => aMinutos(r.hora) <= minutosAhora && minutosAhora < aMinutos(r.hora) + DURACION);
  if (actual) return { tipo: 'ocupada', reserva: actual };
  const proxima = activas.find((r) => aMinutos(r.hora) > minutosAhora);
  if (proxima && aMinutos(proxima.hora) - minutosAhora <= 60) return { tipo: 'pronto', reserva: proxima };
  return { tipo: 'libre', reserva: proxima || null };
}
