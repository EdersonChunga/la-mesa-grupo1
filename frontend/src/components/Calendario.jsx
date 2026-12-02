import { memo, useMemo } from 'react';
import { Button } from 'react-bootstrap';
import { hoyISO, nombreMes, semanasDelMes, sumarMeses } from '../utils/fechas';

/**
 * Calendario mensual reutilizable (cliente y administrador).
 * - Cliente: bloquea días pasados y días llenos.
 * - Admin: muestra cuántas reservas hay por día (color según la carga).
 * React.memo: solo se vuelve a dibujar si cambian sus props.
 */
function Calendario({ mes, valor, onElegir, onCambiarMes, conteo = {}, modo = 'cliente', semana = false, cargando = false }) {
  const hoy = hoyISO();
  const semanas = useMemo(() => semanasDelMes(mes), [mes]); // solo se recalcula al cambiar de mes
  const filas = semana ? semanas.filter((f) => f.includes(valor)) : semanas;
  const admin = modo === 'admin';
  const mesActual = hoy.slice(0, 7);

  return (
    <div className={`calendario ${cargando ? 'cargando' : ''}`} data-modo={modo}>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="h5 fw-bold mb-0">{nombreMes(mes)}</h2>
        <div className="d-flex gap-2">
          <Button variant="outline-secondary" size="sm" aria-label="Mes anterior"
            disabled={!admin && mes <= mesActual} onClick={() => onCambiarMes(sumarMeses(mes, -1))}>‹</Button>
          <Button variant="outline-secondary" size="sm" aria-label="Mes siguiente" onClick={() => onCambiarMes(sumarMeses(mes, 1))}>›</Button>
        </div>
      </div>
      <div className="cal-grid cal-head">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}</div>
      {filas.map((fila, i) => (
        <div className="cal-grid" key={fila.find(Boolean)}>
          {fila.map((fecha, j) => {
            if (!fecha) return <span key={`v${j}`} />;
            const info = conteo[fecha];
            const pasado = !admin && fecha < hoy;
            const lleno = !admin && !pasado && info?.lleno;
            const carga = admin && info?.reservas ? (info.reservas >= 20 ? 'alta' : info.reservas >= 10 ? 'media' : 'baja') : '';
            return (
              <button key={fecha} type="button" disabled={pasado || lleno} onClick={() => onElegir(fecha)}
                aria-label={`${Number(fecha.slice(8))}${lleno ? ', lleno' : ''}${admin && info ? `, ${info.reservas} reservas` : ''}`}
                aria-pressed={fecha === valor}
                style={{ '--i': i * 7 + j }}
                className={`cal-dia ${fecha === valor ? 'activo' : ''} ${fecha === hoy ? 'hoy' : ''} ${carga ? `carga-${carga}` : ''}`}>
                <span>{Number(fecha.slice(8))}</span>
                {admin && info?.reservas > 0 && <small>{info.reservas} res.</small>}
                {lleno && <small>Lleno</small>}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default memo(Calendario);
