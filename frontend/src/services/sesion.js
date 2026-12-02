// Guarda el token JWT mientras la pestaña está abierta (sessionStorage).
// Solo se guarda la sesión; los datos del negocio viven en el backend.
const CLAVE = 'lamesa.sesion';

let enMemoria = null;

export function leerSesion() {
  if (enMemoria) return enMemoria;
  try {
    const guardada = JSON.parse(sessionStorage.getItem(CLAVE));
    if (guardada?.expiraEn && guardada.expiraEn < Date.now()) {
      sessionStorage.removeItem(CLAVE);
      return null;
    }
    enMemoria = guardada;
    return guardada;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  enMemoria = sesion;
  try { sessionStorage.setItem(CLAVE, JSON.stringify(sesion)); } catch { /* navegación privada */ }
}

export function borrarSesion() {
  enMemoria = null;
  try { sessionStorage.removeItem(CLAVE); } catch { /* sin acceso */ }
}

export const tokenActual = () => leerSesion()?.token ?? null;
export const usuarioActual = () => leerSesion()?.user ?? null;

// "15m", "2h", "1d" -> milisegundos
export function duracionAMs(texto = '15m') {
  const m = /^(\d+)([smhd])$/.exec(String(texto));
  if (!m) return 15 * 60 * 1000;
  return Number(m[1]) * { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[m[2]];
}
