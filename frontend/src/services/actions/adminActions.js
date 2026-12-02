import { redirect } from 'react-router-dom';
import { cancelarReserva, crearReserva, editarReserva } from '../reservas.service';
import { crearMesa, darDeBajaMesa, editarMesa } from '../mesas.service';
import { mensajeDeError } from '../http';
import { store } from '../../store/store';
import { agregarAviso } from '../../store/avisosSlice';
import { marcarAccionLocal } from '../../utils/ultimaAccion';
import { crearPlato, editarPlato, eliminarPlato } from '../platos.service';

const datosDelFormulario = (form) => ({
  fecha: form.fecha,
  hora: form.hora,
  personas: Number(form.personas),
  mesaId: form.mesaId,
  estado: form.estado,
  cliente: { nombre: form.nombre, telefono: form.telefono, correo: form.correo || '' },
  comentario: form.comentario || '',
});

const respuestaDeError = (e) => {
  if (e.response?.status === 401) throw redirect('/admin/login');
  return { error: mensajeDeError(e), errores: e.response?.data?.errores || {}, sugerencias: e.response?.data?.sugerencias || [] };
};

// POST /reservas
export async function nuevaReservaAction({ request }) {
  const form = Object.fromEntries(await request.formData());
  marcarAccionLocal();
  try {
    const r = await crearReserva(datosDelFormulario(form));
    store.dispatch(agregarAviso(`Reserva ${r.codigo} guardada`));
    return redirect('/admin/reservas');
  } catch (e) {
    return respuestaDeError(e);
  }
}

// PUT /reservas/:id
export async function editarReservaAction({ request, params }) {
  const form = Object.fromEntries(await request.formData());
  marcarAccionLocal();
  try {
    const r = await editarReserva(params.id, datosDelFormulario(form));
    store.dispatch(agregarAviso(`Reserva ${r.codigo} actualizada`));
    return redirect('/admin/reservas');
  } catch (e) {
    return respuestaDeError(e);
  }
}

// DELETE /reservas/:id  (borrado lógico)
export async function cancelarReservaAction({ params }) {
  marcarAccionLocal();
  try {
    await cancelarReserva(params.id);
    store.dispatch(agregarAviso('Reserva cancelada. La mesa quedó libre.', 'secondary'));
    return redirect('/admin/reservas');
  } catch (e) {
    return respuestaDeError(e);
  }
}

// Acciones rápidas de la lista (confirmar una reserva pendiente) con useFetcher
export async function cambiarEstadoAction({ request, params }) {
  const form = Object.fromEntries(await request.formData());
  marcarAccionLocal();
  try {
    await editarReserva(params.id, { estado: form.estado });
    store.dispatch(agregarAviso(`Reserva marcada como ${form.estado}`));
    return { ok: true };
  } catch (e) {
    return respuestaDeError(e);
  }
}

// Mesas: crear, bloquear/activar o dar de baja (según "intent")
export async function mesasAction({ request }) {
  const form = Object.fromEntries(await request.formData());
  marcarAccionLocal();
  try {
    if (form.intent === 'crear') {
      const m = await crearMesa({ numero: Number(form.numero), capacidad: Number(form.capacidad), zona: form.zona });
      store.dispatch(agregarAviso(`Mesa ${m.numero} agregada`));
    } else if (form.intent === 'estado') {
      const m = await editarMesa(form.id, { estado: form.estado });
      store.dispatch(agregarAviso(`Mesa ${m.numero} ${form.estado === 'bloqueada' ? 'bloqueada' : 'activada'}`));
    } else if (form.intent === 'baja') {
      await darDeBajaMesa(form.id);
      store.dispatch(agregarAviso('Mesa dada de baja', 'secondary'));
    }
    return { ok: true };
  } catch (e) {
    return respuestaDeError(e);
  }
}

// POST / PUT / DELETE /platos  (un solo action con "intent", como el de mesas)
export async function cartaAction({ request }) {
  const form = Object.fromEntries(await request.formData());
  try {
    if (form.intent === 'crear') {
      const p = await crearPlato({ nombre: form.nombre, categoria: form.categoria, precio: Number(form.precio), descripcion: form.descripcion, etiquetas: form.etiquetas });
      store.dispatch(agregarAviso(`${p.nombre} agregado a la carta`));
      return { ok: true };
    }
    if (form.intent === 'disponible') {
      const p = await editarPlato(form.id, { disponible: form.disponible === 'true' });
      store.dispatch(agregarAviso(p.disponible ? `${p.nombre} vuelve a la carta` : `${p.nombre} oculto de la carta`, 'secondary'));
      return { ok: true };
    }
    if (form.intent === 'eliminar') {
      await eliminarPlato(form.id);
      store.dispatch(agregarAviso('Plato eliminado', 'secondary'));
      return { ok: true };
    }
    return null;
  } catch (e) {
    return respuestaDeError(e);
  }
}
