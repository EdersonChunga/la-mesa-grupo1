// Único lugar que lee las variables de entorno de Vite
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
export const BASE_URL = import.meta.env.BASE_URL || '/';
