import { Button, ButtonGroup, Form } from 'react-bootstrap';
import { Link, useLoaderData, useSearchParams } from 'react-router-dom';
import { TituloAdmin } from '../../components/Layouts.jsx';
import TimelineDia from '../../components/TimelineDia.jsx';
import { EstadoBadge } from '../../components/ui.jsx';
import { useReloj } from '../../hooks/useTiempoReal';
import { fechaLarga, hoyISO, sumarDias } from '../../utils/fechas';

export default function AdminDia() {
  const { fecha, reservas, mesas } = useLoaderData();
  const [, setParams] = useSearchParams();
  const ahora = useReloj(30000);
  const minutos = fecha === hoyISO() ? ahora.getHours() * 60 + ahora.getMinutes() : -1;
  const ir = (f) => setParams({ fecha: f });

  return (
    <>
      <TituloAdmin atras="/admin" extra={
        <>
          <ButtonGroup size="sm">
            <Button variant="outline-secondary" onClick={() => ir(sumarDias(fecha, -1))} aria-label="Día anterior">‹</Button>
            <Button variant="outline-secondary" onClick={() => ir(hoyISO())}>Hoy</Button>
            <Button variant="outline-secondary" onClick={() => ir(sumarDias(fecha, 1))} aria-label="Día siguiente">›</Button>
          </ButtonGroup>
          <Form.Control type="date" size="sm" value={fecha} onChange={(e) => e.target.value && ir(e.target.value)} style={{ width: 160 }} aria-label="Elegir fecha" />
          <Button as={Link} to={`/admin/reservas/nueva?fecha=${fecha}`} size="sm">+ Reserva este día</Button>
        </>
      }>{fechaLarga(fecha)}</TituloAdmin>
      <TimelineDia mesas={mesas} reservas={reservas} minutosAhora={minutos} />
      <div className="d-flex gap-2 mt-3 align-items-center flex-wrap">
        <EstadoBadge estado="confirmada" /><EstadoBadge estado="pendiente" />
        <small className="text-secondary ms-2">Haz clic en un bloque para ver el detalle. La línea roja marca la hora actual.</small>
      </div>
    </>
  );
}
