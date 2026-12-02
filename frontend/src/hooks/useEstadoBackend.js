import { useEffect, useState } from 'react';
import { API_URL } from '../config';

/**
 * Comprueba cada cierto tiempo si el BACKEND (otro proceso, otro puerto) responde en GET /health.
 * Devuelve 'verificando' | 'ok' | 'caido'. Se usa para avisar al usuario con un mensaje claro
 * en lugar de dejar la pantalla vacía cuando el servidor está apagado.
 */
export function useEstadoBackend(cadaMs = 15000) {
  const [estado, setEstado] = useState('verificando');

  useEffect(() => {
    if (typeof fetch === 'undefined') return undefined;
    let vivo = true;
    let control;
    const verificar = async () => {
      control?.abort();
      control = new AbortController();
      try {
        const r = await fetch(`${API_URL}/health`, { signal: control.signal });
        if (vivo) setEstado(r.ok ? 'ok' : 'caido');
      } catch (e) {
        if (vivo && e.name !== 'AbortError') setEstado('caido');
      }
    };
    verificar();
    const t = setInterval(verificar, cadaMs);
    const alVolver = () => { if (document.visibilityState === 'visible') verificar(); };
    document.addEventListener('visibilitychange', alVolver);
    return () => { vivo = false; clearInterval(t); control?.abort(); document.removeEventListener('visibilitychange', alVolver); };
  }, [cadaMs]);

  return estado;
}
