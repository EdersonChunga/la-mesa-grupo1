import { Button, Container } from 'react-bootstrap';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { Logo } from '../components/ui.jsx';
import { mensajeDeError } from '../services/http';

export default function ErrorPage() {
  const error = useRouteError();
  const noEncontrado = isRouteErrorResponse(error) && error.status === 404;
  const sinConexion = error?.isAxiosError && !error.response;
  return (
    <Container className="py-5 text-center" style={{ maxWidth: 560 }}>
      <Logo alto={56} />
      <h1 className="h3 fw-bold mt-4">{noEncontrado ? 'Página no encontrada' : sinConexion ? 'Sin conexión con el servidor' : 'Algo salió mal'}</h1>
      <p className="text-secondary">{noEncontrado ? 'La dirección no existe o la reserva ya no está disponible.' : error?.isAxiosError ? mensajeDeError(error) : 'Intenta de nuevo en unos segundos.'}</p>
      <Button as={Link} to="/" className="mt-2">Volver al inicio</Button>
    </Container>
  );
}

export function NoAutorizado() {
  return (
    <Container className="py-5 text-center" style={{ maxWidth: 560 }}>
      <h1 className="h3 fw-bold">Acceso denegado</h1>
      <p className="text-secondary">Tu cuenta no tiene permiso para ver esta sección.</p>
      <Button as={Link} to="/">Volver al inicio</Button>
    </Container>
  );
}

export function NoEncontrado() {
  return (
    <Container className="py-5 text-center" style={{ maxWidth: 560 }}>
      <h1 className="h3 fw-bold">Página no encontrada</h1>
      <p className="text-secondary">La dirección que buscas no existe.</p>
      <Button as={Link} to="/">Volver al inicio</Button>
    </Container>
  );
}
