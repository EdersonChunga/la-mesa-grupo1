import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import { Link, Form as MainForm, Navigate, useActionData, useNavigate, useNavigation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Paso } from '../components/Layouts.jsx';
import { useAuth } from '../contexts/AuthContext';
import { actualizarCliente, actualizarComentario, elegirHora, seleccionarReserva } from '../store/reservaSlice';
import { fechaCorta } from '../utils/fechas';

export function validarCliente({ nombre, telefono, correo }) {
  const e = {};
  if (nombre.trim().length < 3) e.nombre = 'Ingresa tu nombre completo.';
  if (!/^9\d{8}$/.test(telefono.replace(/\s/g, ''))) e.telefono = 'Ingresa un teléfono de 9 dígitos que empiece con 9.';
  if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) e.correo = 'Revisa el correo.';
  return e;
}

export default function Datos() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const reserva = useSelector(seleccionarReserva);
  const respuesta = useActionData();
  const enviando = useNavigation().state === 'submitting';
  const [tocados, setTocados] = useState({});

  // Al llegar con sesión iniciada, se completan nombre y correo de la cuenta
  useEffect(() => {
    if (user && !reserva.cliente.nombre) dispatch(actualizarCliente({ nombre: user.name, correo: user.email }));
  }, [user, reserva.cliente.nombre, dispatch]);

  const errores = useMemo(() => validarCliente(reserva.cliente), [reserva.cliente]);
  const hayErrores = Object.keys(errores).length > 0;

  if (!reserva.fecha || !reserva.hora) return <Navigate to="/reservar/fecha" replace />;

  const campo = (nombre) => ({
    name: nombre,
    value: reserva.cliente[nombre],
    onChange: (e) => dispatch(actualizarCliente({ [nombre]: e.target.value })),
    onBlur: () => setTocados((t) => ({ ...t, [nombre]: true })),
    isInvalid: Boolean((tocados[nombre] || respuesta) && (errores[nombre] || respuesta?.errores?.[nombre])),
    // v3: check verde en cuanto el campo es correcto (hallazgo: T3 era la tarea más lenta)
    isValid: Boolean(reserva.cliente[nombre] && !errores[nombre] && !respuesta?.errores?.[nombre] && (tocados[nombre] || String(reserva.cliente[nombre]).length > 2)),
  });
  const mensaje = (nombre) => errores[nombre] || respuesta?.errores?.[nombre];

  return (
    <Paso titulo="Tus datos" paso={3} atras="/reservar/horarios" foto="pachamanca.png" fotoTexto="Pachamanca">
      <div className="tarjeta resumen d-flex justify-content-between align-items-center mb-4">
        <div><small className="text-secondary d-block">Resumen</small>
          <strong>{fechaCorta(reserva.fecha)} · {reserva.hora} · {reserva.personas} {reserva.personas === 1 ? 'persona' : 'personas'}</strong></div>
        <Link to="/reservar/fecha">Cambiar</Link>
      </div>

      {respuesta?.error && (
        <Alert variant={respuesta.conflicto ? 'warning' : 'danger'} className="alerta-entra">
          {respuesta.conflicto && <strong className="d-block">Esa fecha y hora ya está reservada</strong>}
          {respuesta.error}
          {respuesta.conflicto && (
            <div className="d-flex flex-wrap gap-2 mt-2">
              {respuesta.horasAlternativas?.map((h) => (
                <Button key={h} size="sm" variant="outline-dark" onClick={() => { dispatch(elegirHora(h)); navigate('/reservar/datos', { replace: true }); }}>Cambiar a {h}</Button>
              ))}
              <Button as={Link} to="/reservar/horarios" size="sm" variant="link">Ver todos los horarios</Button>
            </div>
          )}
        </Alert>
      )}

      <MainForm method="post" noValidate>
        {/* Datos de los pasos anteriores (vienen del store de Redux) */}
        <input type="hidden" name="fecha" value={reserva.fecha} />
        <input type="hidden" name="hora" value={reserva.hora} />
        <input type="hidden" name="personas" value={reserva.personas} />

        <Form.Group className="mb-3" controlId="nombre"><Form.Label className="fw-semibold">Nombre completo</Form.Label>
          <Form.Control {...campo('nombre')} placeholder="Ej.: Ana Pérez" autoComplete="name" />
          <Form.Control.Feedback type="invalid">{mensaje('nombre')}</Form.Control.Feedback></Form.Group>
        <Form.Group className="mb-3" controlId="telefono"><Form.Label className="fw-semibold">Teléfono</Form.Label>
          <Form.Control {...campo('telefono')} placeholder="987 654 321" inputMode="numeric" autoComplete="tel" />
          {!campo('telefono').isInvalid && <Form.Text>9 dígitos. Te escribiremos si hay algún cambio.</Form.Text>}
          <Form.Control.Feedback type="invalid">{mensaje('telefono')}</Form.Control.Feedback></Form.Group>
        <Form.Group className="mb-3" controlId="correo"><Form.Label className="fw-semibold">Correo electrónico</Form.Label>
          <Form.Control {...campo('correo')} type="email" placeholder="tucorreo@ejemplo.com" autoComplete="email" />
          <Form.Control.Feedback type="invalid">{mensaje('correo')}</Form.Control.Feedback></Form.Group>
        <Form.Group className="mb-4" controlId="comentario"><Form.Label className="fw-semibold">Comentario (opcional)</Form.Label>
          <Form.Control as="textarea" rows={2} name="comentario" maxLength={200} value={reserva.comentario}
            onChange={(e) => dispatch(actualizarComentario(e.target.value))} placeholder="Ej.: cumpleaños, mesa cerca a la ventana" /></Form.Group>

        <Button type="submit" size="lg" className="px-5 btn-brillo" disabled={hayErrores || enviando}>
          {enviando ? <><Spinner size="sm" className="me-2" />Confirmando…</> : 'Confirmar reserva'}
        </Button>
      </MainForm>
    </Paso>
  );
}
