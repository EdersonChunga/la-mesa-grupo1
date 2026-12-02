import { api } from './http';

// Módulo CARTA del backend (GET público; POST, PUT y DELETE solo administradores)
export const listarPlatos = async (params = {}) => (await api.get('/platos', { params })).data.platos;
export const obtenerPlato = async (id) => (await api.get(`/platos/${id}`)).data.plato;
export const crearPlato = async (datos) => (await api.post('/platos', datos)).data.plato;
export const editarPlato = async (id, datos) => (await api.put(`/platos/${id}`, datos)).data.plato;
export const eliminarPlato = async (id) => api.delete(`/platos/${id}`);
