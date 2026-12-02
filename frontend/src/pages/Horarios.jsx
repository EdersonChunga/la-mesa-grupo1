import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button } from 'react-bootstrap';
import { Link, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Paso } from '../components/Layouts.jsx';
import SelectorHorarios from '../components/SelectorHorarios.jsx';
import { Cargando, EnVivo } from '../components/ui.jsx';
import { obtenerDisponibilidad } from '../services/reservas.service';
import { mensajeDeError } from '../services/http';
import { elegirHora, seleccionarReserva } from '../store/reservaSlice';
import { useTiempoReal } from '../hooks/useTiempoReal';
import { fechaCorta } from '../utils/fechas';

export default function Horarios() {
  const dispatch = useDispatch();
  const { fecha, personas, hora } = useSelector(seleccionarReserva);
  const [turnos, setTurnos] = useState(null);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0); // sube cuando llega un aviso en tiempo real
  const [horaPerdida, setHoraPerdida] = useState(null); // hora elegida que otro cliente acaba de reservar
  const horaRef = useRef(hora);
  useEffect(() => { horaRef.current = hora; }, [hora]);

  useEffect(() => {
    if (!fecha) return undefined;
    const control = new AbortController();
    obtenerDisponibilidad(fecha, personas, control.signal)
      .then((d) => {
        setTurnos(d.turnos);
        setError(null);
        // Si el horario que elegí acaba de ocuparse, se deselecciona y se avisa
        const elegida = horaRef.current;
        if (elegida && !d.turnos.flatMap((t) => t.horarios).find((h) => h.hora === elegida)?.libre) {
          setHoraPerdida(elegida);
          dispatch(elegirHora(null));
        }
      })
      .catch((e) => { if (e.name !== 'CanceledError') setError(mensajeDeError(e)); });
    return () => control.abort();
  }, [fecha, personas, version, dispatch]);

  // Si otra persona reserva mientras miras, los horarios se actualizan solos
  const conectado = useTiempoReal(useCallback((ev) => { if (!ev.fecha || ev.fecha === fecha) setVersion((v) => v + 1); }, [fecha]));

  const alElegir = useCallback((h) => { setHoraPerdida(null); dispatch(elegirHora(h)); }, [dispatch]);

  if (!fecha) return <Navigate to="/reservar/fecha" replace />;

  const sinHorarios = turnos && turnos.every((t) => t.horarios.every((h) => !h.libre));

  return (
    <Paso titulo="Horarios disponibles" paso={2} atras="/reservar/fecha" foto="anticuchos.jpeg" fotoTexto="Anticuchos">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <p className="fw-semibold mb-0">{fechaCorta(fecha)} · {personas} {personas === 1 ? 'persona' : 'personas'}</p>
        <EnVivo conectado={conectado} />
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {horaPerdida && (
        <Alert variant="warning" className="alerta-entra" role="alert" dismissible onClose={() => setHoraPerdida(null)}>
          <strong>La hora {horaPerdida} ya está reservada.</strong> Otro cliente acaba de tomar la última mesa para {personas} {personas === 1 ? 'persona' : 'personas'}. Elige otro horario.
        </Alert>
      )}
      {!turnos && !error && <Cargando texto="Buscando mesas libres…" />}
      {turnos && <SelectorHorarios turnos={turnos} valor={hora} onElegir={alElegir} />}
      {sinHorarios && <Alert variant="warning">No quedan mesas para {personas} personas ese día. <Link to="/reservar/fecha">Elige otra fecha</Link>.</Alert>}
      <Button as={Link} to="/reservar/datos" size="lg" className={`px-5 mt-3 btn-brillo ${!hora ? 'disabled' : ''}`} aria-disabled={!hora}>
        {hora ? `Continuar con ${hora}` : 'Elige un horario'}
      </Button>
    </Paso>
  );
}
