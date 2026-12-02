import { exigirSesion, manejarErrorDeRuta } from '../http';
import { listarReservas, obtenerReserva } from '../reservas.service';
import { listarPlatos } from '../platos.service';

const soloClientes = exigirSesion(['user', 'admin']);

// GET  /reservas  -> Mis reservas (el backend devuelve solo las del usuario)
export async function misReservasLoader({ request }) {
  soloClientes(request);
  try {
    return await listarReservas();
  } catch (e) {
    return manejarErrorDeRuta(e);
  }
}

// GET  /reservas/:id  -> confirmación y modal de cancelación
export async function miReservaLoader({ request, params }) {
  soloClientes(request);
  try {
    return await obtenerReserva(params.id);
  } catch (e) {
    return manejarErrorDeRuta(e);
  }
}

// Paso 3: solo exige sesión (los datos vienen del store de Redux)
export function datosLoader({ request }) {
  soloClientes(request);
  return null;
}

// GET  /platos  -> Carta (pública, no exige sesión)
export function cartaLoader() {
  return listarPlatos();
}
