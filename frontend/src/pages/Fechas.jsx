import { useCallback, useEffect, useState } from 'react';
import { Alert, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Calendario from '../components/Calendario.jsx';
import { Paso } from '../components/Layouts.jsx';
import { ContadorPersonas } from '../components/ui.jsx';
import { obtenerResumenDelMes } from '../services/reservas.service';
import { mensajeDeError } from '../services/http';
import { MAX_PERSONAS, elegirFecha, restarPersona, seleccionarReserva, sumarPersona } from '../store/reservaSlice';
import { fechaLarga, hoyISO, mesDe } from '../utils/fechas';

export default function Fechas() {
  const dispatch = useDispatch();
  const { fecha, personas } = useSelector(seleccionarReserva);
  const [mes, setMes] = useState(() => mesDe(fecha || hoyISO()));
  const [resumen, setResumen] = useState({ mes: null, dias: {} });
  const [error, setError] = useState(null);
  const cargando = resumen.mes !== mes; // se deriva del estado, sin un useState extra

  // Efecto secundario: pedir al backend qué días están llenos cada vez que cambia el mes
  useEffect(() => {
    const control = new AbortController();
    obtenerResumenDelMes(mes, control.signal)
      .then((r) => { setResumen({ mes, dias: r.dias }); setError(null); })
      .catch((e) => { if (e.name !== 'CanceledError') setError(mensajeDeError(e)); });
    return () => control.abort(); // si el usuario cambia rápido de mes, se cancela la petición anterior
  }, [mes]);

  // useCallback: el Calendario (memo) recibe siempre la misma función y no se redibuja de más
  const alElegir = useCallback((f) => dispatch(elegirFecha(f)), [dispatch]);
  const sumar = useCallback(() => dispatch(sumarPersona()), [dispatch]);
  const restar = useCallback(() => dispatch(restarPersona()), [dispatch]);

  return (
    <Paso titulo="Elige fecha y personas" paso={1} atras="/" foto="causa-limena.jpeg" fotoTexto="Causa limeña">
      {error && <Alert variant="danger">{error}</Alert>}
      <div className="tarjeta mb-4">
        <Calendario mes={mes} valor={fecha} onElegir={alElegir} onCambiarMes={setMes} conteo={resumen.dias} cargando={cargando && !error} />
      </div>
      <h2 className="h6 fw-bold">Número de personas</h2>
      <div className="mb-4"><ContadorPersonas valor={personas} max={MAX_PERSONAS} onSumar={sumar} onRestar={restar} /></div>
      {/* Mejora de la prueba de usabilidad (P3): grupos de más de 8 personas */}
      {personas === MAX_PERSONAS && (
        <Alert variant="info" className="alerta-entra py-2" data-testid="grupo-grande">
          <strong>¿Son más de 8?</strong> Para grupos grandes juntamos mesas. Reserva para 8 y en el paso 3 escribe en el comentario cuántas personas vienen en total.
        </Alert>
      )}
      <div className="d-flex flex-wrap align-items-center gap-3">
        <Button as={Link} to="/reservar/horarios" size="lg" className={`px-5 btn-brillo ${!fecha ? 'disabled' : ''}`} aria-disabled={!fecha}>
          Ver horarios
        </Button>
        <span className="text-secondary">{fecha ? `${fechaLarga(fecha)} · ${personas} ${personas === 1 ? 'persona' : 'personas'}` : 'Elige un día del calendario'}</span>
      </div>
    </Paso>
  );
}
