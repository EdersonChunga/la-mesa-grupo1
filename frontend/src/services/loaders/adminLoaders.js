import { exigirSesion, manejarErrorDeRuta } from '../http';
import { listarReservas, obtenerReserva, obtenerResumenDelMes } from '../reservas.service';
import { listarMesas } from '../mesas.service';
import { hoyISO, mesDe } from '../../utils/fechas';
import { listarPlatos } from '../platos.service';

const soloAdmin = exigirSesion(['admin'], '/admin/login');
const LOGIN = '/admin/login';

const fechaDeLaUrl = (request) => new URL(request.url).searchParams.get('fecha') || hoyISO();

// Calendario: resumen del mes + reservas del día elegido + mesas
export async function calendarioLoader({ request }) {
  soloAdmin(request);
  const fecha = fechaDeLaUrl(request);
  try {
    const [resumen, reservas, mesas] = await Promise.all([
      obtenerResumenDelMes(mesDe(fecha)),
      listarReservas({ fecha }),
      listarMesas(),
    ]);
    return { fecha, resumen, reservas, mesas };
  } catch (e) {
    return manejarErrorDeRuta(e, LOGIN);
  }
}

// Línea de tiempo del día
export async function diaLoader({ request }) {
  soloAdmin(request);
  const fecha = fechaDeLaUrl(request);
  try {
    const [reservas, mesas] = await Promise.all([listarReservas({ fecha }), listarMesas()]);
    return { fecha, reservas, mesas };
  } catch (e) {
    return manejarErrorDeRuta(e, LOGIN);
  }
}

// GET /reservas con filtros de la URL (?q=&fecha=&estado=)
export async function reservasLoader({ request }) {
  soloAdmin(request);
  const url = new URL(request.url);
  const filtros = { q: url.searchParams.get('q') || '', fecha: url.searchParams.get('fecha') || '', estado: url.searchParams.get('estado') || '' };
  try {
    const [reservas, mesas] = await Promise.all([listarReservas(filtros), listarMesas(true)]);
    return { reservas, mesas, filtros };
  } catch (e) {
    return manejarErrorDeRuta(e, LOGIN);
  }
}

// GET /reservas/:id  (detalle y cancelar)
export async function reservaLoader({ request, params }) {
  soloAdmin(request);
  try {
    const [reserva, mesas] = await Promise.all([obtenerReserva(params.id), listarMesas(true)]);
    return { reserva, mesas };
  } catch (e) {
    return manejarErrorDeRuta(e, LOGIN);
  }
}

// Formulario nuevo / editar: mesas + todas las reservas (para validar conflictos en vivo)
export async function formReservaLoader({ request, params }) {
  soloAdmin(request);
  try {
    const [mesas, reservas, reserva] = await Promise.all([
      listarMesas(),
      listarReservas(),
      params.id ? obtenerReserva(params.id) : null,
    ]);
    const fecha = new URL(request.url).searchParams.get('fecha');
    return { mesas, reservas, reserva, fechaSugerida: fecha || hoyISO() };
  } catch (e) {
    return manejarErrorDeRuta(e, LOGIN);
  }
}

// Mesas + reservas de hoy (para pintar cuáles están ocupadas ahora)
export async function mesasLoader({ request }) {
  soloAdmin(request);
  try {
    const [mesas, reservas] = await Promise.all([listarMesas(true), listarReservas({ fecha: hoyISO() })]);
    return { mesas, reservas };
  } catch (e) {
    return manejarErrorDeRuta(e, LOGIN);
  }
}

export function perfilLoader({ request }) {
  soloAdmin(request);
  return null;
}

// GET /platos?todos=1 -> Carta del panel (incluye los platos ocultos)
export async function adminCartaLoader({ request }) {
  soloAdmin(request);
  try {
    return await listarPlatos({ todos: 1 });
  } catch (e) {
    return manejarErrorDeRuta(e, LOGIN);
  }
}
