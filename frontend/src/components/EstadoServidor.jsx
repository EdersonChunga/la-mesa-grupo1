import { memo } from 'react';
import { API_URL } from '../config';

/** Aviso fijo cuando el backend no responde (frontend y backend corren en puertos distintos). */
export const EstadoServidor = memo(function EstadoServidor({ estado }) {
  if (estado !== 'caido') return null;
  return (
    <div className="aviso-servidor" role="alert" data-testid="aviso-servidor">
      <strong>Sin conexión con el servidor.</strong>{' '}
      La página funciona, pero el backend en <code>{API_URL}</code> no responde. Enciéndelo con <code>npm run dev</code> dentro de <code>backend/</code>.
    </div>
  );
});
