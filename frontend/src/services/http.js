import axios from 'axios';
import { redirect } from 'react-router-dom';
import { API_URL } from '../config';
import { leerSesion, tokenActual } from './sesion';

// Instancia de Axios con la dirección del backend
export const api = axios.create({ baseURL: API_URL, timeout: 10000 });

// Interceptor: agrega el token JWT a cada petición
api.interceptors.request.use((config) => {
  const token = tokenActual();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Interceptor: si el token venció (401), avisa a la app para cerrar la sesión
let alExpirar = () => {};
export const registrarAlExpirar = (fn) => { alExpirar = fn; };

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && tokenActual()) alExpirar();
    return Promise.reject(error);
  },
);

/** Mensaje legible a partir de un error de Axios. */
export function mensajeDeError(error) {
  if (!error.response) return 'No se pudo conectar con el servidor. Verifica que el backend esté encendido (puerto 8080).';
  return error.response.data?.message || 'Ocurrió un error inesperado.';
}

/** Para loaders de rutas privadas: sin sesión (o sin el rol) redirige al login. */
export function exigirSesion(roles, destino = '/login') {
  return (request) => {
    const sesion = leerSesion();
    if (!sesion?.token) {
      const desde = request ? new URL(request.url).pathname : '/';
      throw redirect(`${destino}?desde=${encodeURIComponent(desde)}`);
    }
    if (roles && !roles.includes(sesion.user.role)) throw redirect('/unauthorized');
  };
}

/** Convierte un 401 en redirección al login dentro de loaders y actions. */
export function manejarErrorDeRuta(error, destino = '/login') {
  if (error.response?.status === 401) throw redirect(destino);
  if (error.response?.status === 404) throw new Response('No encontrado', { status: 404 });
  throw error;
}
