import { Alert, Button, Spinner } from 'react-bootstrap';
import { Link, Form as MainForm, useActionData, useLoaderData, useNavigation } from 'react-router-dom';
import MyModal from '../../components/MyModal.jsx';
import { fechaCorta } from '../../utils/fechas';

export default function CancelarReserva() {
  const { reserva: r, mesas } = useLoaderData();
  const respuesta = useActionData();
  const enviando = useNavigation().state === 'submitting';
  const mesa = mesas.find((m) => m.id === r.mesaId);
  return (
    <MyModal myTitle="¿Cancelar esta reserva?">
      <p className="fw-semibold mb-1">{r.cliente.nombre} · {fechaCorta(r.fecha)} · {r.hora} · Mesa {mesa?.numero}</p>
      <p className="text-secondary mb-1">Esta acción libera la mesa para otros clientes.</p>
      <p className="small text-secondary">La reserva no se borra: queda registrada como <strong>cancelada</strong> (borrado lógico).</p>
      {respuesta?.error && <Alert variant="danger">{respuesta.error}</Alert>}
      <MainForm method="delete" className="d-flex gap-2 justify-content-end mt-4">
        <Button as={Link} to=".." variant="outline-secondary">Volver</Button>
        <Button type="submit" variant="danger" disabled={enviando}>{enviando && <Spinner size="sm" className="me-2" />}Cancelar reserva</Button>
      </MainForm>
    </MyModal>
  );
}
