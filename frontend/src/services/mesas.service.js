import { api } from './http';

export const listarMesas = async (todas = false) => (await api.get('/mesas', { params: todas ? { todas: 1 } : {} })).data.mesas;
export const crearMesa = async (datos) => (await api.post('/mesas', datos)).data.mesa;
export const editarMesa = async (id, datos) => (await api.put(`/mesas/${id}`, datos)).data.mesa;
export const darDeBajaMesa = async (id) => api.delete(`/mesas/${id}`);
