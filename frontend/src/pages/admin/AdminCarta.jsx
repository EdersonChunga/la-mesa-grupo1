import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Badge, Button, Form, Spinner, Table } from 'react-bootstrap';
import { useFetcher, useLoaderData } from 'react-router-dom';
import { TituloAdmin } from '../../components/Layouts.jsx';
import { ModalConfirmar } from '../../components/ui.jsx';
import { CATEGORIAS } from '../../data/contenido.js';

const NOMBRE_CATEGORIA = Object.fromEntries(CATEGORIAS.map((c) => [c.id, c.nombre]));
const soles = (n) => `S/ ${Number(n).toFixed(2)}`;

/** Fila de la tabla: el interruptor guarda al instante (PUT /platos/:id). */
const FilaPlato = memo(function FilaPlato({ plato, i, onEliminar }) {
  const fetcher = useFetcher();
  const guardando = fetcher.state !== 'idle';
  // Interfaz optimista: se muestra el nuevo valor mientras el backend responde
  const disponible = fetcher.formData ? fetcher.formData.get('disponible') === 'true' : plato.disponible !== false;
  return (
    <tr style={{ '--i': i }} className={disponible ? '' : 'fila-cancelada'}>
      <td><span className="fw-semibold">{plato.nombre}</span><br /><small className="text-secondary">{plato.descripcion}</small></td>
      <td>{NOMBRE_CATEGORIA[plato.categoria] ?? plato.categoria}</td>
      <td className="fw-semibold">{soles(plato.precio)}</td>
      <td>
        <fetcher.Form method="post" className="d-flex align-items-center gap-2">
          <input type="hidden" name="intent" value="disponible" />
          <input type="hidden" name="id" value={plato.id} />
          <input type="hidden" name="disponible" value={String(!disponible)} />
          <Form.Check type="switch" id={`disp-${plato.id}`} checked={disponible} onChange={(e) => fetcher.submit(e.currentTarget.form)}
            label={disponible ? 'En carta' : 'Oculto'} aria-label={`Mostrar ${plato.nombre} en la carta`} />
          {guardando && <Spinner size="sm" />}
        </fetcher.Form>
      </td>
      <td><Button size="sm" variant="link" className="text-danger p-0" onClick={() => onEliminar(plato)}>Eliminar</Button></td>
    </tr>
  );
});

export default function AdminCarta() {
  const platos = useLoaderData();
  const nuevo = useFetcher();
  const baja = useFetcher();
  const formRef = useRef(null);
  const [categoria, setCategoria] = useState('todos');
  const [porEliminar, setPorEliminar] = useState(null);

  const visibles = useMemo(() => (categoria === 'todos' ? platos : platos.filter((p) => p.categoria === categoria)), [platos, categoria]);
  const errores = nuevo.data?.errores || {};

  // Al guardar con éxito se limpia el formulario
  useEffect(() => { if (nuevo.state === 'idle' && nuevo.data?.ok) formRef.current?.reset(); }, [nuevo.state, nuevo.data]);

  return (
    <>
      <TituloAdmin extra={<Form.Select size="sm" value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Filtrar por categoría" style={{ width: 200 }}>
        {CATEGORIAS.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
      </Form.Select>}>Carta</TituloAdmin>

      <div className="tarjeta mb-4">
        <h2 className="h6 fw-bold mb-3">Agregar plato</h2>
        {nuevo.data?.error && <Alert variant="danger" className="py-2">{nuevo.data.error}</Alert>}
        <nuevo.Form method="post" ref={formRef} className="row g-3 align-items-start" noValidate>
          <input type="hidden" name="intent" value="crear" />
          <Form.Group className="col-md-4"><Form.Label>Nombre</Form.Label>
            <Form.Control name="nombre" isInvalid={!!errores.nombre} placeholder="Arroz con mariscos" />
            <Form.Control.Feedback type="invalid">{errores.nombre}</Form.Control.Feedback></Form.Group>
          <Form.Group className="col-md-3"><Form.Label>Categoría</Form.Label>
            <Form.Select name="categoria" isInvalid={!!errores.categoria} defaultValue="fondos">
              {CATEGORIAS.filter((c) => c.id !== 'todos').map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </Form.Select></Form.Group>
          <Form.Group className="col-md-2"><Form.Label>Precio (S/)</Form.Label>
            <Form.Control name="precio" type="number" min="1" step="0.5" isInvalid={!!errores.precio} placeholder="45" />
            <Form.Control.Feedback type="invalid">{errores.precio}</Form.Control.Feedback></Form.Group>
          <Form.Group className="col-md-3"><Form.Label>Etiquetas</Form.Label>
            <Form.Control name="etiquetas" placeholder="Picante, Para compartir" /></Form.Group>
          <Form.Group className="col-md-9"><Form.Label>Descripción</Form.Label>
            <Form.Control name="descripcion" maxLength={160} placeholder="Ingredientes principales" /></Form.Group>
          <div className="col-md-3 d-flex align-items-end" style={{ minHeight: 70 }}>
            <Button type="submit" className="w-100" disabled={nuevo.state !== 'idle'}>
              {nuevo.state !== 'idle' && <Spinner size="sm" className="me-2" />}Guardar plato
            </Button>
          </div>
        </nuevo.Form>
      </div>

      <div className="tarjeta p-0 overflow-hidden">
        <Table responsive hover className="mb-0 tabla-reservas align-middle">
          <thead><tr><th>Plato</th><th>Categoría</th><th>Precio</th><th>Visible en la carta</th><th /></tr></thead>
          <tbody>
            {visibles.map((p, i) => <FilaPlato key={p.id} plato={p} i={i} onEliminar={setPorEliminar} />)}
            {visibles.length === 0 && <tr><td colSpan={5} className="text-center text-secondary py-4">No hay platos en esta categoría.</td></tr>}
          </tbody>
        </Table>
      </div>
      <p className="text-secondary small mt-2">{platos.length} platos · <Badge bg="none" className="estado estado-confirmada">{platos.filter((p) => p.disponible !== false).length} visibles</Badge></p>

      <ModalConfirmar show={!!porEliminar} titulo="¿Eliminar este plato?" textoAceptar="Sí, eliminar" enviando={baja.state !== 'idle'}
        onCerrar={() => setPorEliminar(null)}
        onAceptar={() => { baja.submit({ intent: 'eliminar', id: porEliminar.id }, { method: 'post' }); setPorEliminar(null); }}>
        <strong>{porEliminar?.nombre}</strong> dejará de aparecer en la carta. Si solo quieres ocultarlo un tiempo, usa el interruptor “Visible en la carta”.
      </ModalConfirmar>
    </>
  );
}
