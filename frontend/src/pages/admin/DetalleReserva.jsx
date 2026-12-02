import { Button } from 'react-bootstrap';
import { Link, useLoaderData } from 'react-router-dom';
import MyModal from '../../components/MyModal.jsx';
import { EstadoBadge } from '../../components/ui.jsx';
import { fechaLarga } from '../../utils/fechas';
import { finDeReserva } from '../../utils/conflictos';

const fechaHora = (iso) => (iso ? new Date(iso).toLocaleString('es-PE', { dateStyle: 'medium', timeStyle: 'short' }) : '—');

export default function DetalleReserva() {
  const { reserva: r, mesas } = useLoaderData();
  const mesa = mesas.find((m) => m.id === r.mesaId);
  const filas = [
    ['Fecha', fechaLarga(r.fecha)],
    ['Horario', `${r.hora} – ${finDeReserva(r.hora)}`],
    ['Personas', r.personas],
    ['Mesa', mesa ? `Mesa ${mesa.numero} (${mesa.capacidad} pers., ${mesa.zona})` : '—'],
    ['Cliente', r.cliente.nombre],
    ['Teléfono', r.cliente.telefono],
    ['Correo', r.cliente.correo || '—'],
    ['Comentario', r.comentario || '—'],
    ['Registrada', `${fechaHora(r.creadaEn)} · ${r.origen === 'web' ? 'por la web' : 'por el personal'}`],
  ];
  if (r.estado === 'cancelada') filas.push(['Cancelada', `${fechaHora(r.canceladaEn)} · por ${r.canceladaPor === 'admin' ? 'el personal' : 'el cliente'}`]);

  return (
    <MyModal myTitle={`Reserva ${r.codigo}`}>
      <div className="mb-3"><EstadoBadge estado={r.estado} /></div>
      <dl className="detalle-lista">
        {filas.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {r.estado !== 'cancelada' && (
        <div className="d-flex gap-2 justify-content-end mt-4">
          <Button as={Link} to={`/admin/reservas/cancelar/${r.id}`} variant="outline-danger">Cancelar reserva</Button>
          <Button as={Link} to={`/admin/reservas/editar/${r.id}`}>Editar</Button>
        </div>
      )}
    </MyModal>
  );
}
