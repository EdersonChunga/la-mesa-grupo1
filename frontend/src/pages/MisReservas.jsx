import { memo, useMemo, useState } from 'react';
import { Button, Nav } from 'react-bootstrap';
import { Link, Outlet, useLoaderData } from 'react-router-dom';
import { Paso } from '../components/Layouts.jsx';
import { EstadoBadge, img } from '../components/ui.jsx';
import { fechaCorta, hoyISO } from '../utils/fechas';

const FOTOS = ['Lomo-Saltado.jpeg', 'cuy.jpeg', 'ceviche.jpeg', 'causa-limena.jpeg', 'Juane.jpeg'];

const TarjetaReserva = memo(function TarjetaReserva({ r, i, cancelable }) {
  return (
    <div className="tarjeta reserva-card mb-3 d-flex gap-3 align-items-center" style={{ '--i': i }}>
      <img src={img(FOTOS[r.codigo.charCodeAt(5) % FOTOS.length])} alt="" className="reserva-thumb" />
      <div className="flex-grow-1">
        <p className="fw-bold mb-1">{fechaCorta(r.fecha)} · {r.hora}</p>
        <p className="text-secondary mb-2">{r.personas} personas · {r.codigo}{r.comentario && ` · ${r.comentario}`}</p>
        {cancelable && <Link to={`cancelar/${r.id}`} className="text-danger fw-semibold">Cancelar reserva</Link>}
      </div>
      <EstadoBadge estado={r.estado} />
    </div>
  );
});

export default function MisReservas() {
  const reservas = useLoaderData();
  const [pestana, setPestana] = useState('proximas');
  const hoy = hoyISO();

  // Agrupa una sola vez por cada cambio de datos
  const grupos = useMemo(() => ({
    proximas: reservas.filter((r) => r.estado !== 'cancelada' && r.fecha >= hoy),
    pasadas: reservas.filter((r) => r.estado !== 'cancelada' && r.fecha < hoy).reverse(),
    canceladas: reservas.filter((r) => r.estado === 'cancelada'),
  }), [reservas, hoy]);

  const lista = grupos[pestana];

  return (
    <Paso titulo="Mis reservas" atras="/" foto="ceviche.jpeg" fotoTexto="Te esperamos">
      <Outlet />
      <Nav variant="pills" className="pestanas mb-4" activeKey={pestana} onSelect={setPestana}>
        <Nav.Item><Nav.Link eventKey="proximas">Próximas ({grupos.proximas.length})</Nav.Link></Nav.Item>
        <Nav.Item><Nav.Link eventKey="pasadas">Pasadas ({grupos.pasadas.length})</Nav.Link></Nav.Item>
        <Nav.Item><Nav.Link eventKey="canceladas">Canceladas ({grupos.canceladas.length})</Nav.Link></Nav.Item>
      </Nav>
      {lista.length === 0 && (
        <div className="tarjeta text-center py-5 vacio">
          <p className="mb-3 text-secondary">{pestana === 'proximas' ? 'No tienes reservas próximas.' : 'No hay reservas aquí.'}</p>
          {pestana === 'proximas' && <Button as={Link} to="/reservar/fecha" className="btn-brillo">Reservar una mesa</Button>}
        </div>
      )}
      {lista.map((r, i) => <TarjetaReserva key={r.id} r={r} i={i} cancelable={pestana === 'proximas'} />)}
    </Paso>
  );
}
