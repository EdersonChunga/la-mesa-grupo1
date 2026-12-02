import { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import { useNavigate } from 'react-router-dom';

// Igual que en el ejemplo de clase: el modal es una RUTA hija.
// Al cerrarlo se navega a la ruta padre ('..').
export default function MyModal({ children, myTitle, size }) {
  const [show, setShow] = useState(true);
  const navigate = useNavigate();

  const handleClose = () => {
    setShow(false);
    navigate('..');
  };

  return (
    <Modal show={show} onHide={handleClose} centered size={size} dialogClassName="modal-lamesa">
      <Modal.Header closeButton>
        <Modal.Title className="h5 fw-bold px-2">{myTitle}</Modal.Title>
      </Modal.Header>
      <Modal.Body className="px-4 pb-4">{children}</Modal.Body>
    </Modal>
  );
}
