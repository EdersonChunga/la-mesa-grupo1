import { memo, useMemo, useState } from 'react';
import { Alert, Badge, Button, Form, Spinner } from 'react-bootstrap';
import { useFetcher, useLoaderData } from 'react-router-dom';
import { TituloAdmin } from '../../components/Layouts.jsx';
import { ModalConfirmar } from '../../components/ui.jsx';
import { useReloj } from '../../hooks/useTiempoReal';
import { estadoMesaAhora, estaActiva, finDeReserva } from '../../utils/conflictos';

const ESTADOS = {
  libre: { texto: 'Libre ahora', clase: 'estado-confirmada' },
  pronto: { texto: 'Reserva pronto', clase: 'estado-pendiente' },
  ocupada: { texto: 'Ocupada', clase: 'estado-ocupada' },
  bloqueada: { texto: 'Bloqueada', clase: 'estado-cancelada' },
  inactiva: { texto: 'De baja', clase: 'estado-cancelada' },
};

const TarjetaMesa = memo(function TarjetaMesa({ mesa, estado, reservasHoy, i, onDarDeBaja }) {
  const fetcher = useFetcher();
  const ocupado = fetcher.state !== 'idle';
  const tipo = mesa.estado === 'inactiva' ? 'inactiva' : estado.tipo;
  const info = ESTADOS[tipo];
  return (
    <div className="col-md-6 col-xl-3" style={{ '--i': i }}>
      <div className={`tarjeta mesa-card mesa-${tipo}`}>
        <div className="mesa-sillas" aria-hidden>{Array.from({ length: mesa.capacidad }, (_, k) => <i key={k} style={{ '--k': k }} />)}</div>
        <div className="d-flex justify-content-between align-items-start">
          <h2 className="h5 fw-bold">Mesa {mesa.numero}</h2>
          <Badge bg="none" className={`estado ${info.clase}`}>{info.texto}</Badge>
        </div>
        <p className="text-secondary mb-1">{mesa.capacidad} personas · {mesa.zona}</p>
        <p className="small mb-3 mesa-detalle">
          {estado.tipo === 'ocupada' && <>{estado.reserva.cliente.nombre} hasta las {finDeReserva(estado.reserva.hora)}</>}
          {estado.tipo === 'pronto' && <>{estado.reserva.cliente.nombre} llega a las {estado.reserva.hora}</>}
          {estado.tipo === 'libre' && (estado.reserva ? <>Próxima: {estado.reserva.hora}</> : <>Sin más reservas hoy</>)}
          {estado.tipo === 'bloqueada' && <>No recibe reservas</>}
          <br /><span className="text-secondary">{reservasHoy} reserva(s) hoy</span>
        </p>
        {mesa.estado !== 'inactiva' && (
          <div className="d-flex gap-2">
            <fetcher.Form method="post">
              <input type="hidden" name="intent" value="estado" />
              <input type="hidden" name="id" value={mesa.id} />
              <input type="hidden" name="estado" value={mesa.estado === 'bloqueada' ? 'activa' : 'bloqueada'} />
              <Button type="submit" size="sm" variant="outline-secondary" disabled={ocupado}>
                {ocupado ? <Spinner size="sm" /> : mesa.estado === 'bloqueada' ? 'Activar' : 'Bloquear'}
              </Button>
            </fetcher.Form>
            <Button size="sm" variant="link" className="text-danger" onClick={() => onDarDeBaja(mesa)}>Dar de baja</Button>
          </div>
        )}
      </div>
    </div>
  );
});

export default function AdminMesas() {
  const { mesas, reservas } = useLoaderData();
  const nueva = useFetcher();
  const baja = useFetcher();
  const [porDarDeBaja, setPorDarDeBaja] = useState(null);
  const [verInactivas, setVerInactivas] = useState(false);
  const ahora = useReloj(30000); // las tarjetas cambian de color con la hora
  const minutos = ahora.getHours() * 60 + ahora.getMinutes();

  const estados = useMemo(() => Object.fromEntries(mesas.map((m) => [m.id, estadoMesaAhora(m, reservas, minutos)])), [mesas, reservas, minutos]);
  const reservasPorMesa = useMemo(() => {
    const c = {};
    reservas.filter(estaActiva).forEach((r) => { c[r.mesaId] = (c[r.mesaId] || 0) + 1; });
    return c;
  }, [reservas]);
  const visibles = verInactivas ? mesas : mesas.filter((m) => m.estado !== 'inactiva');
  const resumen = useMemo(() => {
    const t = { libre: 0, ocupada: 0, pronto: 0 };
    mesas.forEach((m) => { if (m.estado === 'activa') t[estados[m.id].tipo]++; });
    return t;
  }, [mesas, estados]);

  return (
    <>
      <TituloAdmin extra={<Form.Check type="switch" id="inactivas" label="Ver dadas de baja" checked={verInactivas} onChange={(e) => setVerInactivas(e.target.checked)} />}>
        Mesas
      </TituloAdmin>
      <p className="text-secondary">Ahora: <strong className="text-success">{resumen.libre} libres</strong> · <strong className="text-danger">{resumen.ocupada} ocupadas</strong> · <strong className="text-warning-emphasis">{resumen.pronto} con reserva en menos de 1 hora</strong>. Se actualiza solo.</p>

      <div className="row g-4">
        {visibles.map((m, i) => (
          <TarjetaMesa key={m.id} mesa={m} estado={estados[m.id]} reservasHoy={reservasPorMesa[m.id] || 0} i={i} onDarDeBaja={setPorDarDeBaja} />
        ))}

        <div className="col-md-6 col-xl-3">
          <nueva.Form method="post" className="tarjeta mesa-nueva h-100" key={mesas.length}>
            <input type="hidden" name="intent" value="crear" />
            <h2 className="h6 fw-bold mb-3">Agregar mesa</h2>
            <div className="row g-2">
              <div className="col-6"><Form.Control name="numero" type="number" min={1} placeholder="N.°" aria-label="Número de mesa" required /></div>
              <div className="col-6"><Form.Control name="capacidad" type="number" min={1} max={12} placeholder="Capacidad" aria-label="Capacidad" required /></div>
              <div className="col-12"><Form.Select name="zona" aria-label="Zona"><option>Salón</option><option>Ventana</option><option>Terraza</option></Form.Select></div>
            </div>
            {nueva.data?.error && <Alert variant="danger" className="py-1 small mt-2 mb-0">{nueva.data.error}</Alert>}
            <Button type="submit" className="w-100 mt-3" disabled={nueva.state !== 'idle'}>{nueva.state !== 'idle' ? <Spinner size="sm" /> : '+ Agregar'}</Button>
          </nueva.Form>
        </div>
      </div>

      <ModalConfirmar show={Boolean(porDarDeBaja)} titulo={`¿Dar de baja la mesa ${porDarDeBaja?.numero}?`} textoAceptar="Dar de baja"
        enviando={baja.state !== 'idle'} onCerrar={() => setPorDarDeBaja(null)}
        onAceptar={() => { baja.submit({ intent: 'baja', id: porDarDeBaja.id }, { method: 'post' }); setPorDarDeBaja(null); }}>
        <p className="mb-0">La mesa deja de aparecer para nuevas reservas. Se conserva en el sistema (borrado lógico).</p>
      </ModalConfirmar>
    </>
  );
}
