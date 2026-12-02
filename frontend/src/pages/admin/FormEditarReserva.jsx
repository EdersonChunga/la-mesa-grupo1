import { useLoaderData } from 'react-router-dom';
import MyModal from '../../components/MyModal.jsx';
import ReservaForm from '../../components/ReservaForm.jsx';

export default function FormEditarReserva() {
  const { mesas, reservas, reserva } = useLoaderData();
  return (
    <MyModal myTitle={`Editar reserva ${reserva.codigo}`} size="lg">
      <ReservaForm reserva={reserva} mesas={mesas} reservas={reservas} method="put" textoBoton="Guardar cambios" />
    </MyModal>
  );
}
