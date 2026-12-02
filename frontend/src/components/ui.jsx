import { memo } from 'react';
import { Badge, Button, Modal, Spinner } from 'react-bootstrap';
import { BASE_URL } from '../config';

export const img = (nombre) => `${BASE_URL}img/${nombre}`;

export function Logo({ alto = 44 }) {
  return <img className="logo-img" src={img('logo-01.png')} alt="La Mesa · Restaurante" style={{ height: alto, width: 'auto' }} />;
}

const ETIQUETAS = { confirmada: 'Confirmada', pendiente: 'Pendiente', cancelada: 'Cancelada' };

export const EstadoBadge = memo(function EstadoBadge({ estado }) {
  return <Badge pill bg="none" className={`estado estado-${estado}`}>{ETIQUETAS[estado] ?? estado}</Badge>;
});

/** Modal de confirmación (cancelar reserva, dar de baja una mesa, etc.). */
export function ModalConfirmar({ show, titulo, children, textoAceptar, onAceptar, onCerrar, enviando = false }) {
  return (
    <Modal show={show} onHide={onCerrar} centered dialogClassName="modal-lamesa">
      <Modal.Body className="p-4">
        <h2 className="h5 fw-bold mb-3">{titulo}</h2>
        <div className="text-secondary">{children}</div>
        <div className="d-flex gap-2 justify-content-end mt-4">
          <Button variant="outline-secondary" onClick={onCerrar} disabled={enviando}>Volver</Button>
          <Button variant="danger" onClick={onAceptar} disabled={enviando}>
            {enviando && <Spinner size="sm" className="me-2" />}{textoAceptar}
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
}

/** Selector de personas controlado (el valor vive en Redux). */
export const ContadorPersonas = memo(function ContadorPersonas({ valor, max = 8, onSumar, onRestar }) {
  return (
    <div className="d-flex align-items-center gap-3">
      <Button variant="outline-secondary" className="contador-btn" disabled={valor <= 1} onClick={onRestar} aria-label="Menos personas">−</Button>
      <span key={valor} className="contador-valor" aria-live="polite" data-testid="personas">{valor}</span>
      <Button variant="outline-secondary" className="contador-btn" disabled={valor >= max} onClick={onSumar} aria-label="Más personas">+</Button>
      <small className="text-secondary">máx. {max}</small>
    </div>
  );
});

/** Foto con zoom al pasar el mouse. */
export function Foto({ src, alt = '', className = '', ratio = '4x3', children }) {
  return (
    <div className={`foto ratio ratio-${ratio} ${className}`}>
      <img src={img(src)} alt={alt} loading="lazy" />
      {children}
    </div>
  );
}

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="d-flex align-items-center gap-2 text-secondary py-4" role="status">
      <Spinner size="sm" /> {texto}
    </div>
  );
}

export function EnVivo({ conectado }) {
  return (
    <span className={`en-vivo ${conectado ? 'on' : ''}`} title={conectado ? 'Actualización en tiempo real activa' : 'Reconectando…'}>
      <i /> {conectado ? 'En vivo' : 'Sin conexión en vivo'}
    </span>
  );
}
