import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { AuthContext } from './AuthContext';
import { authReducer, sesionVacia } from './authReducer';
import { borrarSesion, duracionAMs, guardarSesion, leerSesion } from '../services/sesion';
import { registrarAlExpirar } from '../services/http';

/**
 * Autenticación (quién eres) y autorización por roles (qué puedes ver).
 * El estado de la sesión se maneja con useReducer y se comparte con useContext.
 */
export function AuthProvider({ children }) {
  const [sesion, dispatch] = useReducer(authReducer, sesionVacia, () => leerSesion() ?? sesionVacia);

  const login = useCallback(({ token, user, expiresIn }) => {
    const nueva = { token, user, expiraEn: Date.now() + duracionAMs(expiresIn) };
    guardarSesion(nueva);
    dispatch({ type: 'login', ...nueva });
  }, []);

  const logout = useCallback(() => {
    borrarSesion();
    dispatch({ type: 'logout' });
  }, []);

  // Si el backend responde 401 (token vencido), se cierra la sesión
  useEffect(() => {
    registrarAlExpirar(() => { borrarSesion(); dispatch({ type: 'expirada' }); });
  }, []);

  // Cierre automático cuando vence el token
  useEffect(() => {
    if (!sesion.expiraEn) return undefined;
    const t = setTimeout(() => { borrarSesion(); dispatch({ type: 'expirada' }); }, Math.max(0, sesion.expiraEn - Date.now()));
    return () => clearTimeout(t);
  }, [sesion.expiraEn]);

  // useMemo evita que todos los componentes que usan el contexto se vuelvan a dibujar sin necesidad
  const valor = useMemo(
    () => ({ user: sesion.user, token: sesion.token, motivo: sesion.motivo, esAdmin: sesion.user?.role === 'admin', login, logout }),
    [sesion, login, logout],
  );

  return <AuthContext value={valor}>{children}</AuthContext>;
}
