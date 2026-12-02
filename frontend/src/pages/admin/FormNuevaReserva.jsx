import { useLoaderData } from 'react-router-dom';
import MyModal from '../../components/MyModal.jsx';
import ReservaForm from '../../components/ReservaForm.jsx';

export default function FormNuevaReserva() {
  const { mesas, reservas, fechaSugerida } = useLoaderData();
  return (
    <MyModal myTitle="Nueva reserva" size="lg">
      <ReservaForm mesas={mesas} reservas={reservas} fechaSugerida={fechaSugerida} method="post" textoBoton="Guardar reserva" />
    </MyModal>
  );
}
