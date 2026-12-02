import { memo, useCallback, useDeferredValue, useMemo, useState } from 'react';
import { Badge, Button, Container, Form } from 'react-bootstrap';
import { Link, useLoaderData } from 'react-router-dom';
import { CATEGORIAS } from '../data/contenido.js';
import { Foto } from '../components/ui.jsx';

const soles = (n) => `S/ ${n.toFixed(2)}`;
const normalizar = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Filtra la carta por categoría y texto (función pura, se prueba con Jest). */
export function filtrarCarta(platos, categoria, texto) {
  const q = normalizar(texto.trim());
  return platos.filter((p) => (categoria === 'todos' || p.categoria === categoria)
    && (!q || normalizar(`${p.nombre} ${p.descripcion ?? p.desc ?? ''} ${p.etiquetas?.join(' ') ?? ''}`).includes(q)));
}

/** Tarjeta de un plato. memo: solo se redibuja si cambia su plato. */
const TarjetaPlato = memo(function TarjetaPlato({ plato, indice }) {
  return (
    <article className="carta-item tarjeta p-0 h-100" style={{ '--i': indice }}>
      {plato.imagen
        ? <Foto src={plato.imagen} alt={plato.nombre} ratio="4x3" />
        : <div className={`carta-sin-foto cat-${plato.categoria}`} aria-hidden><span>{plato.nombre[0]}</span></div>}
      <div className="p-3 d-flex flex-column gap-2">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <h3 className="h6 fw-bold mb-0">{plato.nombre}</h3>
          <span className="carta-precio">{soles(plato.precio)}</span>
        </div>
        <p className="text-secondary small mb-0">{plato.descripcion}</p>
        <div className="d-flex flex-wrap gap-1">
          {plato.etiquetas?.map((e) => <Badge key={e} bg="none" className="carta-etiqueta">{e}</Badge>)}
        </div>
      </div>
    </article>
  );
});

export default function Carta() {
  // Los platos vienen del backend: GET /platos (cartaLoader)
  const PLATOS = useLoaderData();
  const [categoria, setCategoria] = useState('todos');
  const [texto, setTexto] = useState('');
  // useDeferredValue: el campo responde al instante y el filtrado se hace sin trabar la escritura
  const textoDiferido = useDeferredValue(texto);
  const platos = useMemo(() => filtrarCarta(PLATOS, categoria, textoDiferido), [PLATOS, categoria, textoDiferido]);
  const conteo = useMemo(() => Object.fromEntries(CATEGORIAS.map((c) => [c.id, filtrarCarta(PLATOS, c.id, '').length])), [PLATOS]);
  const limpiar = useCallback(() => { setTexto(''); setCategoria('todos'); }, []);

  return (
    <Container className="paso">
      <header className="text-center mb-4">
        <p className="sobre">Nuestra carta</p>
        <h1 className="fw-bold titulo-display">Sabores del Perú</h1>
        <p className="text-secondary mb-0">Precios en soles, incluyen IGV. Consulta por opciones sin gluten.</p>
      </header>

      <div className="carta-filtros tarjeta mb-4">
        <div className="d-flex flex-wrap gap-2" role="tablist" aria-label="Categorías de la carta">
          {CATEGORIAS.map((c) => (
            <button key={c.id} type="button" role="tab" aria-selected={categoria === c.id}
              className={`chip ${categoria === c.id ? 'activo' : ''}`} onClick={() => setCategoria(c.id)}>
              {c.nombre} <small>{conteo[c.id]}</small>
            </button>
          ))}
        </div>
        <Form.Control type="search" value={texto} onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar: ceviche, picante, sin alcohol…" aria-label="Buscar en la carta" className="carta-buscar" />
      </div>

      <p className="text-secondary small" aria-live="polite" data-testid="resultados">
        {platos.length} {platos.length === 1 ? 'plato' : 'platos'}
      </p>

      {platos.length === 0 ? (
        <div className="tarjeta text-center py-5 vacio">
          <p className="fw-semibold mb-2">No encontramos “{texto}” en la carta.</p>
          <Button variant="outline-primary" onClick={limpiar}>Ver toda la carta</Button>
        </div>
      ) : (
        <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-lg-4">
          {platos.map((p, i) => <div key={p.id} className="col"><TarjetaPlato plato={p} indice={i} /></div>)}
        </div>
      )}

      <div className="carta-cta tarjeta mt-5 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div><h2 className="h5 fw-bold mb-1">¿Se te antojó?</h2><p className="text-secondary mb-0">Asegura tu mesa en 3 pasos.</p></div>
        <Button as={Link} to="/reservar/fecha" size="lg" className="px-4 btn-brillo">Reservar mesa</Button>
      </div>
    </Container>
  );
}
