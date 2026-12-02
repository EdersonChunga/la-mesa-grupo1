import { useEffect } from 'react';
import { Toast, ToastContainer } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { quitarAviso } from '../store/avisosSlice';

function Aviso({ aviso }) {
  const dispatch = useDispatch();
  useEffect(() => {
    const t = setTimeout(() => dispatch(quitarAviso(aviso.id)), 3800);
    return () => clearTimeout(t);
  }, [aviso.id, dispatch]);
  return (
    <Toast bg={aviso.tipo} className="toast-entra" onClose={() => dispatch(quitarAviso(aviso.id))}>
      <Toast.Body className="text-white fw-semibold d-flex justify-content-between gap-3">
        <span>✓ {aviso.texto}</span>
        <button type="button" className="btn-close btn-close-white" aria-label="Cerrar" onClick={() => dispatch(quitarAviso(aviso.id))} />
      </Toast.Body>
      {/* Microinteracción: la barra se vacía mientras el aviso sigue en pantalla */}
      <span className="toast-tiempo" style={{ '--dur': '3800ms' }} aria-hidden />
    </Toast>
  );
}

/** Muestra los avisos guardados en Redux (los dispara cualquier action o componente). */
export default function Avisos() {
  const avisos = useSelector((s) => s.avisos.lista);
  return (
    <ToastContainer position="bottom-end" className="p-4 position-fixed" style={{ zIndex: 2000 }}>
      {avisos.map((a) => <Aviso key={a.id} aviso={a} />)}
    </ToastContainer>
  );
}
