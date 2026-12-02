import { useMemo, useState } from 'react';
import { Alert, Button, Form, Spinner } from 'react-bootstrap';
import { Link, Form as MainForm, useActionData, useNavigation } from 'react-router-dom';
import { TODAS_LAS_HORAS, finDeReserva, hayConflicto, mesasLibres } from '../utils/conflictos';

const validarCampos = ({ nombre, telefono, personas }) => {
  const e = {};
  if (nombre.trim().length < 3) e.nombre = 'Ingresa el nombre del cliente.';
  if (!/^9\d{8}$/.test(telefono.replace(/\s/g, ''))) e.telefono = 'Teléfono de 9 dígitos que empiece con 9.';
  if (personas < 1 || personas > 8) e.personas = 'Entre 1 y 8 personas.';
  return e;
};

/**
 * Formulario compartido para NUEVA y EDITAR reserva (como ProductForm del diagrama de clase).
 * Valida el conflicto de horario mientras se escribe y sugiere mesas libres.
 */
export default function ReservaForm({ reserva, mesas, reservas, fechaSugerida, method = 'post', textoBoton = 'Guardar' }) {
  const respuesta = useActionData();
  const navigation = useNavigation();
  const enviando = navigation.state === 'submitting';

  const [f, setF] = useState(() => ({
    nombre: reserva?.cliente.nombre ?? '',
    telefono: reserva?.cliente.telefono ?? '',
    correo: reserva?.cliente.correo ?? '',
    personas: reserva?.personas ?? 2,
    fecha: reserva?.fecha ?? fechaSugerida,
    hora: reserva?.hora ?? '20:00',
    mesaId: reserva?.mesaId ?? '',
    estado: reserva?.estado === 'cancelada' ? 'confirmada' : (reserva?.estado ?? 'confirmada'),
    comentario: reserva?.comentario ?? '',
  }));
  const [tocados, setTocados] = useState({});
  const cambiar = (campo) => (e) => setF((prev) => ({ ...prev, [campo]: campo === 'personas' ? Number(e.target.value) : e.target.value }));
  const tocar = (campo) => () => setTocados((t) => ({ ...t, [campo]: true }));

  // Validación en tiempo real (se recalcula solo si cambian fecha, hora, mesa o reservas)
  const conflicto = useMemo(
    () => hayConflicto({ id: reserva?.id, fecha: f.fecha, hora: f.hora, mesaId: f.mesaId }, reservas),
    [reserva?.id, f.fecha, f.hora, f.mesaId, reservas],
  );
  const libres = useMemo(
    () => mesasLibres({ fecha: f.fecha, hora: f.hora, personas: f.personas, excluirId: reserva?.id }, mesas, reservas),
    [f.fecha, f.hora, f.personas, reserva?.id, mesas, reservas],
  );
  const ocupacion = useMemo(() => {
    const mapa = {};
    mesas.forEach((m) => { mapa[m.id] = hayConflicto({ id: reserva?.id, fecha: f.fecha, hora: f.hora, mesaId: m.id }, reservas); });
    return mapa;
  }, [mesas, reservas, f.fecha, f.hora, reserva?.id]);

  // Reservas que ya ocupan alguna mesa en esa fecha y hora (para avisar al admin)
  const yaReservadas = useMemo(
    () => mesas.filter((m) => ocupacion[m.id]).map((m) => ({ mesa: m, reserva: ocupacion[m.id] })),
    [mesas, ocupacion],
  );
  // Mesas libres por cada hora del día elegido: si es 0, esa fecha y hora ya está reservada
  const libresPorHora = useMemo(() => {
    const mapa = {};
    TODAS_LAS_HORAS.forEach((h) => {
      mapa[h] = mesasLibres({ fecha: f.fecha, hora: h, personas: f.personas, excluirId: reserva?.id }, mesas, reservas).length;
    });
    return mapa;
  }, [f.fecha, f.personas, reserva?.id, mesas, reservas]);
  const horaLlena = f.fecha && libres.length === 0;
  const otrasHoras = TODAS_LAS_HORAS.filter((h) => h !== f.hora && libresPorHora[h] > 0);

  const errores = validarCampos(f);
  const mesaSel = mesas.find((m) => m.id === f.mesaId);
  const mesaChica = mesaSel && mesaSel.capacidad < f.personas;
  const bloqueado = Boolean(conflicto) || horaLlena || mesaChica || Object.keys(errores).length > 0 || !f.mesaId;
  const verError = (c) => (tocados[c] || respuesta) && (errores[c] || respuesta?.errores?.[c]);

  return (
    <MainForm method={method} noValidate>
      <div className="row g-3">
        <Form.Group className="col-md-7" controlId="nombre">
          <Form.Label className="fw-semibold">Cliente</Form.Label>
          <Form.Control name="nombre" value={f.nombre} onChange={cambiar('nombre')} onBlur={tocar('nombre')} placeholder="Ej.: Jorge Salas" isInvalid={!!verError('nombre')} autoFocus />
          <Form.Control.Feedback type="invalid">{verError('nombre')}</Form.Control.Feedback>
        </Form.Group>
        <Form.Group className="col-md-5" controlId="telefono">
          <Form.Label className="fw-semibold">Teléfono</Form.Label>
          <Form.Control name="telefono" value={f.telefono} onChange={cambiar('telefono')} onBlur={tocar('telefono')} placeholder="987 111 222" inputMode="numeric" isInvalid={!!verError('telefono')} />
          <Form.Control.Feedback type="invalid">{verError('telefono')}</Form.Control.Feedback>
        </Form.Group>
        <input type="hidden" name="correo" value={f.correo} />

        <Form.Group className="col-4" controlId="personas">
          <Form.Label className="fw-semibold">Personas</Form.Label>
          <Form.Control type="number" min={1} max={8} name="personas" value={f.personas} onChange={cambiar('personas')} isInvalid={!!errores.personas} />
        </Form.Group>
        <Form.Group className="col-4" controlId="fecha">
          <Form.Label className="fw-semibold">Fecha</Form.Label>
          <Form.Control type="date" name="fecha" value={f.fecha} onChange={cambiar('fecha')} />
        </Form.Group>
        <Form.Group className="col-4" controlId="hora">
          <Form.Label className="fw-semibold">Hora</Form.Label>
          <Form.Select name="hora" value={f.hora} onChange={cambiar('hora')}>
            {TODAS_LAS_HORAS.map((h) => (
              <option key={h} value={h} disabled={libresPorHora[h] === 0 && h !== f.hora}>
                {h}{libresPorHora[h] === 0 ? ' — reservado' : libresPorHora[h] <= 2 ? ` — quedan ${libresPorHora[h]}` : ''}
              </option>
            ))}
          </Form.Select>
        </Form.Group>

        <Form.Group className="col-12" controlId="mesaId">
          <Form.Label className="fw-semibold">Mesa</Form.Label>
          <Form.Select name="mesaId" value={f.mesaId} onChange={cambiar('mesaId')} isInvalid={Boolean(conflicto) || mesaChica}>
            <option value="">Elige una mesa…</option>
            {mesas.filter((m) => m.estado === 'activa').map((m) => {
              const choque = ocupacion[m.id];
              return (
                <option key={m.id} value={m.id}>
                  Mesa {m.numero} · {m.capacidad} pers. — {choque ? `Ocupada ${choque.hora}–${finDeReserva(choque.hora)}` : m.capacidad < f.personas ? 'Muy pequeña' : 'Libre'}
                </option>
              );
            })}
          </Form.Select>
          {mesaChica && <Form.Control.Feedback type="invalid">La mesa {mesaSel.numero} es para {mesaSel.capacidad} personas.</Form.Control.Feedback>}
        </Form.Group>
      </div>

      {horaLlena && !conflicto && (
        <Alert variant="danger" className="conflicto alerta-entra mt-3" role="alert">
          <strong>Fecha y hora reservadas</strong>
          <div>El {f.fecha} a las {f.hora} ya no quedan mesas libres para {f.personas} {f.personas === 1 ? 'persona' : 'personas'}. Elige otra hora.</div>
          {otrasHoras.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mt-2">
              {otrasHoras.slice(0, 4).map((h) => (
                <Button key={h} size="sm" variant="outline-danger" onClick={() => setF((p) => ({ ...p, hora: h, mesaId: '' }))}>Usar {h}</Button>
              ))}
            </div>
          )}
        </Alert>
      )}

      {!horaLlena && !conflicto && yaReservadas.length > 0 && (
        <Alert variant="warning" className="alerta-entra mt-3 mb-0" role="status">
          <strong>Ya hay {yaReservadas.length} {yaReservadas.length === 1 ? 'reserva' : 'reservas'} en este horario</strong>
          <ul className="mb-1 ps-3 small">
            {yaReservadas.map(({ mesa, reserva: r }) => (
              <li key={r.id}>Mesa {mesa.numero}: {r.cliente.nombre} · {r.hora}–{finDeReserva(r.hora)} ({r.personas} pers.)</li>
            ))}
          </ul>
          <div className="small">Quedan {libres.length} {libres.length === 1 ? 'mesa libre' : 'mesas libres'}: {libres.map((m) => m.numero).join(', ')}.</div>
          {!f.mesaId && (
            <Button size="sm" variant="outline-dark" className="mt-2" onClick={() => setF((p) => ({ ...p, mesaId: libres[0].id }))}>Asignar Mesa {libres[0].numero}</Button>
          )}
        </Alert>
      )}

      {conflicto && (
        <Alert variant="danger" className="conflicto alerta-entra mt-3" role="alert">
          <strong>Conflicto de horario</strong>
          <div>La mesa {mesaSel?.numero} ya tiene reserva de {conflicto.hora} a {finDeReserva(conflicto.hora)}.
            {libres.length > 0 ? ` Mesas libres a las ${f.hora}: ${libres.map((m) => m.numero).join(', ')}` : ' No quedan mesas libres a esa hora.'}</div>
          <div className="d-flex flex-wrap gap-2 mt-2">
            {libres.slice(0, 3).map((m) => (
              <Button key={m.id} size="sm" variant="outline-danger" onClick={() => setF((p) => ({ ...p, mesaId: m.id }))}>Usar Mesa {m.numero}</Button>
            ))}
          </div>
        </Alert>
      )}

      <div className="row g-3 mt-1">
        <Form.Group className="col-md-5" controlId="estado">
          <Form.Label className="fw-semibold">Estado</Form.Label>
          <Form.Select name="estado" value={f.estado} onChange={cambiar('estado')}>
            <option value="confirmada">Confirmada</option>
            <option value="pendiente">Pendiente</option>
          </Form.Select>
        </Form.Group>
        <Form.Group className="col-md-7" controlId="comentario">
          <Form.Label className="fw-semibold">Comentario</Form.Label>
          <Form.Control name="comentario" value={f.comentario} onChange={cambiar('comentario')} placeholder="Ej.: llamó por teléfono, cumpleaños…" />
        </Form.Group>
      </div>

      {respuesta?.error && <Alert variant="danger" className="mt-3 mb-0 alerta-entra">{respuesta.error}</Alert>}

      <div className="d-flex justify-content-end gap-2 mt-4">
        <Button as={Link} to=".." variant="outline-secondary">Cancelar</Button>
        <Button type="submit" disabled={bloqueado || enviando} className="px-4 btn-brillo">
          {enviando && <Spinner size="sm" className="me-2" />}{textoBoton}
        </Button>
      </div>
    </MainForm>
  );
}
