import { useEffect, useRef, useState } from 'react';
import { API_URL } from '../config';

/**
 * Se conecta al canal de tiempo real del backend (GET /reservas/stream, Server-Sent Events).
 * Cada vez que alguien crea, edita o cancela una reserva, se ejecuta `alCambiar`.
 * useEffect abre la conexión al montar el componente y la cierra al desmontarlo.
 */
export function useTiempoReal(alCambiar, { activo = true } = {}) {
  const [conectado, setConectado] = useState(false);
  const callback = useRef(alCambiar);

  // Siempre usa la versión más reciente de la función sin reabrir la conexión
  useEffect(() => { callback.current = alCambiar; }, [alCambiar]);

  useEffect(() => {
    if (!activo || typeof EventSource === 'undefined') return undefined;
    const fuente = new EventSource(`${API_URL}/reservas/stream`);
    fuente.onopen = () => setConectado(true);
    fuente.onerror = () => setConectado(false); // el navegador reintenta solo
    fuente.addEventListener('cambio', (e) => {
      try { callback.current?.(JSON.parse(e.data)); } catch { callback.current?.({}); }
    });
    return () => { fuente.close(); setConectado(false); };
  }, [activo]);

  return conectado;
}

/** Devuelve la hora actual en minutos y se actualiza cada `cadaMs` (para pintar mesas ocupadas "ahora"). */
export function useReloj(cadaMs = 30000) {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setAhora(new Date()), cadaMs);
    return () => clearInterval(t);
  }, [cadaMs]);
  return ahora;
}
