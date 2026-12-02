import { Alert, Button, Spinner } from 'react-bootstrap';
import { Link, Form as MainForm, useActionData, useLoaderData, useNavigation } from 'react-router-dom';
import MyModal from '../components/MyModal.jsx';
import { fechaCorta } from '../utils/fechas';

export default function CancelarMiReserva() {
  const r = useLoaderData();
  const respuesta = useActionData();
  const enviando = useNavigation().state === 'submitting';
  return (
    <MyModal myTitle="¿Cancelar tu reserva?">
      <p className="fw-semibold mb-1">{fechaCorta(r.fecha)} · {r.hora} · {r.personas} personas</p>
      <p className="text-secondary">Código {r.codigo}. Esta acción libera la mesa para otros clientes.</p>
      {respuesta?.error && <Alert variant="danger">{respuesta.error}</Alert>}
      <MainForm method="delete" className="d-flex gap-2 justify-content-end mt-4">
        <Button as={Link} to=".." variant="outline-secondary">Volver</Button>
        <Button type="submit" variant="danger" disabled={enviando}>{enviando && <Spinner size="sm" className="me-2" />}Cancelar reserva</Button>
      </MainForm>
    </MyModal>
  );
}
