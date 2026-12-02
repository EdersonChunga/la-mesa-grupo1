import { memo, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DURACION, aMinutos, estaActiva } from '../utils/conflictos';

const INI = 12 * 60;
const FIN = 23 * 60;
const pct = (m) => ((m - INI) / (FIN - INI)) * 100;

/** Línea de tiempo del día: filas = mesas, columnas = horas. Cada bloque es una reserva. */
function TimelineDia({ mesas, reservas, minutosAhora }) {
  // Agrupa las reservas por mesa una sola vez (useMemo)
  const porMesa = useMemo(() => {
    const mapa = {};
    reservas.filter(estaActiva).forEach((r) => { (mapa[r.mesaId] ||= []).push(r); });
    return mapa;
  }, [reservas]);

  return (
    <div className="tarjeta p-3 timeline">
      <div className="tl-fila tl-cab">
        <span />
        <div className="tl-pista">
          {Array.from({ length: 12 }, (_, i) => 12 + i).map((h) => (
            <span key={h} className="tl-hora" style={{ left: `${pct(h * 60)}%` }}>{String(h).padStart(2, '0')}:00</span>
          ))}
        </div>
      </div>
      {mesas.map((m, fila) => (
        <div className="tl-fila" key={m.id}>
          <span className="tl-mesa">Mesa {m.numero} <small className="text-secondary">· {m.capacidad}p{m.estado === 'bloqueada' && ' · bloq.'}</small></span>
          <div className={`tl-pista ${m.estado === 'bloqueada' ? 'bloqueada' : ''}`}>
            <div className="tl-cerrado" style={{ left: `${pct(16 * 60)}%`, width: `${pct(19 * 60) - pct(16 * 60)}%` }} />
            {minutosAhora >= INI && minutosAhora <= FIN && <div className="tl-ahora" style={{ left: `${pct(minutosAhora)}%` }} />}
            {(porMesa[m.id] || []).map((r, i) => (
              <Link key={r.id} to={`/admin/reservas/${r.id}`} className={`tl-bloque estado-${r.estado}`}
                style={{ left: `${pct(aMinutos(r.hora))}%`, width: `${pct(aMinutos(r.hora) + DURACION) - pct(aMinutos(r.hora))}%`, '--d': `${fila * 60 + i * 90}ms` }}
                title={`${r.hora} · ${r.cliente.nombre} · ${r.personas} pers. · ${r.estado}`}>
                {r.cliente.nombre.split(' ')[0]} · {r.personas}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default memo(TimelineDia);
