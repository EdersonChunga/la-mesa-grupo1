import { memo } from 'react';
import { Button } from 'react-bootstrap';

const TITULOS = { almuerzo: 'Almuerzo', cena: 'Cena' };

// Texto corto bajo la hora: "Reservado" si ya no hay mesas, "Últimas N" si quedan pocas
const ULTIMAS = 2;
function etiqueta(h) {
  if (!h.libre) return 'Reservado';
  if (h.mesasLibres <= ULTIMAS) return h.mesasLibres === 1 ? 'Última mesa' : `Últimas ${h.mesasLibres}`;
  return null;
}

/** Cuadrícula de horarios: libre / ocupado / seleccionado. Los datos vienen del backend. */
function SelectorHorarios({ turnos, valor, onElegir }) {
  return (
    <>
      {turnos.map((t) => (
        <section key={t.turno} className="mb-4">
          <h3 className="h6 fw-semibold mb-2">{TITULOS[t.turno] ?? t.turno}</h3>
          <div className="row g-2 row-cols-3 row-cols-sm-4">
            {t.horarios.map((h, i) => {
              const nota = etiqueta(h);
              return (
                <div className="col" key={h.hora} style={{ '--i': i }}>
                  <Button className={`w-100 hora-btn ${!h.libre ? 'ocupado' : ''} ${nota && h.libre ? 'pocas' : ''}`}
                    variant={valor === h.hora ? 'primary' : h.libre ? 'outline-primary' : 'light'}
                    disabled={!h.libre} aria-pressed={valor === h.hora}
                    aria-label={`${h.hora}${nota ? `, ${nota}` : ''}`}
                    title={h.libre ? `${h.mesasLibres} mesa(s) libre(s)` : 'Esta fecha y hora ya está reservada'}
                    onClick={() => onElegir(h.hora)}>
                    <span className={!h.libre ? 'text-decoration-line-through' : ''}>{h.hora}</span>
                    {nota && <small className="hora-nota d-block">{nota}</small>}
                  </Button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <div className="d-flex flex-wrap gap-4 small text-secondary mb-2">
        <span><i className="dot dot-libre" /> Disponible</span>
        <span><i className="dot dot-ocupado" /> Reservado</span>
        <span><i className="dot dot-sel" /> Seleccionado</span>
      </div>
    </>
  );
}

export default memo(SelectorHorarios);
