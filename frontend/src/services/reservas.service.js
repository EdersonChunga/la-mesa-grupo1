import { api } from './http';

export const listarReservas = async (filtros = {}) => {
  const params = Object.fromEntries(Object.entries(filtros).filter(([, v]) => v));
  return (await api.get('/reservas', { params })).data.reservas;
};
export const obtenerReserva = async (id) => (await api.get(`/reservas/${id}`)).data.reserva;
export const crearReserva = async (datos) => (await api.post('/reservas', datos)).data.reserva;
export const editarReserva = async (id, datos) => (await api.put(`/reservas/${id}`, datos)).data.reserva;
export const cancelarReserva = async (id) => api.delete(`/reservas/${id}`);

export const obtenerDisponibilidad = async (fecha, personas, signal) =>
  (await api.get('/reservas/disponibilidad', { params: { fecha, personas }, signal })).data.disponibilidad;

export const obtenerResumenDelMes = async (mes, signal) =>
  (await api.get('/reservas/resumen', { params: { mes }, signal })).data.resumen;
