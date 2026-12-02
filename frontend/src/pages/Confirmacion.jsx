import { useEffect } from 'react';
import { Button, Container } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { reiniciarReserva } from '../store/reservaSlice';
import { Link, useLoaderData } from 'react-router-dom';
import { Foto } from '../components/ui.jsx';
import { fechaLarga } from '../utils/fechas';
import { finDeReserva } from '../utils/conflictos';

const enlaceCalendario = (r) => {
  const t = (fecha, hora) => `${fecha.replaceAll('-', '')}T${hora.replace(':', '')}00`;
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Reserva en La Mesa',
    dates: `${t(r.fecha, r.hora)}/${t(r.fecha, finDeReserva(r.hora))}`,
    details: `Código ${r.codigo} · ${r.personas} personas`,
    location: 'Restaurante La Mesa, San Isidro, Lima',
    ctz: 'America/Lima',
  });
  return `https://calendar.google.com/calendar/render?${q}`;
};

export default function Confirmacion() {
  const r = useLoaderData();
  const dispatch = useDispatch();

  // La reserva ya se guardó en el backend: se limpia el "carrito" para la próxima
  useEffect(() => { dispatch(reiniciarReserva()); }, [dispatch]);
  return (
    <Container className="paso text-center" style={{ maxWidth: 680 }}>
      <h1 className="h2 fw-bold mb-4">¡Tu mesa está reservada!</h1>
      <svg className="check-svg mb-4" viewBox="0 0 100 100" aria-hidden>
        <circle className="check-aro" cx="50" cy="50" r="44" /><path className="check-tick" d="M30 52l14 14 27-30" />
      </svg>
      <div className="tarjeta text-start p-0 overflow-hidden mb-4 conf-card">
        <Foto src="rocoto_relleno.jpeg" ratio="21x9" />
        <div className="p-4">
          <p className="h5 fw-bold text-primary" data-testid="codigo">Código {r.codigo}</p>
          <p className="mb-1">{fechaLarga(r.fecha)} · {r.hora}</p>
          <p className="mb-1">{r.personas} {r.personas === 1 ? 'persona' : 'personas'} · Mesa asignada al llegar</p>
          <p className="mb-0">A nombre de {r.cliente.nombre}</p>
        </div>
      </div>
      <div className="d-flex flex-wrap gap-3 justify-content-center">
        <Button href={enlaceCalendario(r)} target="_blank" rel="noreferrer" size="lg" className="px-4 btn-brillo">Agregar a mi calendario</Button>
        <Button as={Link} to="/mis-reservas" size="lg" variant="outline-secondary">Ver mis reservas</Button>
      </div>
    </Container>
  );
}
