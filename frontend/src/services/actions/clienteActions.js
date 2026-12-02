import { redirect } from 'react-router-dom';
import { cancelarReserva, crearReserva } from '../reservas.service';
import { mensajeDeError } from '../http';
import { store } from '../../store/store';
import { agregarAviso } from '../../store/avisosSlice';

// POST /reservas  (paso 3 del cliente)
export async function crearReservaAction({ request }) {
  const form = Object.fromEntries(await request.formData());
  try {
    const reserva = await crearReserva({
      fecha: form.fecha,
      hora: form.hora,
      personas: Number(form.personas),
      cliente: { nombre: form.nombre, telefono: form.telefono, correo: form.correo },
      comentario: form.comentario,
    });
    // el store se reinicia en la pantalla de confirmación (si se hiciera aquí, el paso 3 se quedaría sin datos antes de navegar)
    return redirect(`/reservar/confirmacion/${reserva.id}`);
  } catch (e) {
    if (e.response?.status === 401) return redirect('/login?desde=/reservar/datos');
    return { error: mensajeDeError(e), errores: e.response?.data?.errores || {}, conflicto: e.response?.status === 409, horasAlternativas: e.response?.data?.horasAlternativas || [] };
  }
}

// DELETE /reservas/:id  (el cliente cancela su reserva: borrado lógico)
export async function cancelarMiReservaAction({ params }) {
  try {
    await cancelarReserva(params.id);
    store.dispatch(agregarAviso('Tu reserva fue cancelada y la mesa quedó libre.'));
    return redirect('/mis-reservas');
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
}
