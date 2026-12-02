import { api } from './http';

export async function iniciarSesion(email, password) {
  const { data } = await api.post('/auth/login', { email, password });
  return data; // { token, expiresIn, user: { id, name, email, role } }
}

export async function registrarse({ name, email, password }) {
  const { data } = await api.post('/auth/register', { name, email, password });
  return data;
}
