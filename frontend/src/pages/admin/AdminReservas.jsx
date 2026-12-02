import { Suspense, memo, useMemo, useState } from 'react';
import { Button, Form, Pagination, Spinner, Table } from 'react-bootstrap';
import { Link, Form as RouterForm, Outlet, useFetcher, useLoaderData, useNavigation, useSubmit } from 'react-router-dom';
import { TituloAdmin } from '../../components/Layouts.jsx';
import { EstadoBadge } from '../../components/ui.jsx';
import { fechaCorta, hoyISO } from '../../utils/fechas';

const POR_PAGINA = 10;

// Fila memorizada: si cambia otra fila o la página, esta no se vuelve a dibujar
const FilaReserva = memo(function FilaReserva({ r, mesa, i }) {
  const fetcher = useFetcher();
  const confirmando = fetcher.state !== 'idle';
  return (
    <tr style={{ '--i': i }} className={r.estado === 'cancelada' ? 'fila-cancelada' : ''}>
      <td className="text-nowrap">{fechaCorta(r.fecha)}</td>
      <td>{r.hora}</td>
      <td><span className="fw-semibold">{r.cliente.nombre}</span><br /><small className="text-secondary">{r.cliente.telefono} · {r.codigo}</small></td>
      <td>{r.personas}</td>
      <td>Mesa {mesa?.numero ?? '—'}</td>
      <td><EstadoBadge estado={r.estado} /></td>
      <td className="text-nowrap acciones">
        <Link to={r.id} title="Ver detalle" aria-label={`Ver reserva ${r.codigo}`}>Ver</Link>
        {r.estado !== 'cancelada' && <>
          <Link to={`editar/${r.id}`} title="Editar">Editar</Link>
          {r.estado === 'pendiente' && (
            <fetcher.Form method="post" action={`/admin/reservas/${r.id}/estado`} className="d-inline">
              <input type="hidden" name="estado" value="confirmada" />
              <Button type="submit" variant="link" size="sm" className="p-0 text-success fw-semibold" disabled={confirmando}>
                {confirmando ? <Spinner size="sm" /> : 'Confirmar'}
              </Button>
            </fetcher.Form>
          )}
          <Link to={`cancelar/${r.id}`} className="text-danger" title="Cancelar">Cancelar</Link>
        </>}
      </td>
    </tr>
  );
});

export default function AdminReservas() {
  const { reservas, mesas, filtros } = useLoaderData();
  const submit = useSubmit();
  const navigation = useNavigation();
  const buscando = navigation.state === 'loading' && navigation.location?.pathname === '/admin/reservas';
  // La página vuelve a 1 cuando cambian los filtros (se deriva, sin useEffect)
  const clave = `${filtros.q}|${filtros.fecha}|${filtros.estado}`;
  const [paginacion, setPaginacion] = useState({ clave, n: 1 });

  const mesasPorId = useMemo(() => Object.fromEntries(mesas.map((m) => [m.id, m])), [mesas]);
  const totalPaginas = Math.max(1, Math.ceil(reservas.length / POR_PAGINA));
  const pagina = Math.min(paginacion.clave === clave ? paginacion.n : 1, totalPaginas);
  const setPagina = (fn) => setPaginacion({ clave, n: typeof fn === 'function' ? fn(pagina) : fn });
  const visibles = useMemo(() => reservas.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA), [reservas, pagina]);
  const conteo = useMemo(() => ({
    confirmada: reservas.filter((r) => r.estado === 'confirmada').length,
    pendiente: reservas.filter((r) => r.estado === 'pendiente').length,
    cancelada: reservas.filter((r) => r.estado === 'cancelada').length,
  }), [reservas]);

  // Los filtros viven en la URL (?q=&fecha=&estado=) y el loader vuelve a consultar al backend
  const alCambiar = (e) => submit(e.currentTarget.form, { replace: true });

  return (
    <>
      {/* Los modales (detalle, nueva, editar, cancelar) se cargan bajo demanda sin ocultar la lista */}
      <Suspense fallback={null}><Outlet /></Suspense>
      <TituloAdmin extra={<Button as={Link} to="nueva">+ Nueva reserva</Button>}>Reservas</TituloAdmin>
      <RouterForm method="get" className="row g-3 mb-4 align-items-end" role="search">
        <div className="col-md-5"><Form.Label htmlFor="q" className="fw-semibold small">Buscar</Form.Label>
          <Form.Control id="q" name="q" defaultValue={filtros.q} placeholder="Nombre, teléfono o código" /></div>
        <div className="col-md-3 col-6"><Form.Label htmlFor="fecha" className="fw-semibold small">Fecha</Form.Label>
          <Form.Control id="fecha" type="date" name="fecha" defaultValue={filtros.fecha} onChange={alCambiar} /></div>
        <div className="col-md-2 col-6"><Form.Label htmlFor="estado" className="fw-semibold small">Estado</Form.Label>
          <Form.Select id="estado" name="estado" defaultValue={filtros.estado} onChange={alCambiar}>
            <option value="">Todos</option><option value="confirmada">Confirmada</option><option value="pendiente">Pendiente</option><option value="cancelada">Cancelada</option>
          </Form.Select></div>
        <div className="col-md-2 d-flex gap-2">
          <Button type="submit" className="flex-grow-1">{buscando ? <Spinner size="sm" /> : 'Buscar'}</Button>
          <Button as={Link} to={`?fecha=${hoyISO()}`} variant="outline-secondary" title="Solo hoy">Hoy</Button>
        </div>
      </RouterForm>

      <div className="d-flex gap-3 small text-secondary mb-2 flex-wrap">
        <span>{reservas.length} resultado(s)</span>
        <span>· {conteo.confirmada} confirmadas</span><span>· {conteo.pendiente} pendientes</span><span>· {conteo.cancelada} canceladas</span>
        {(filtros.q || filtros.fecha || filtros.estado) && <Link to="/admin/reservas">Quitar filtros</Link>}
      </div>

      <div className={`tarjeta p-0 overflow-hidden ${buscando ? 'opacity-50' : ''}`}>
        <Table hover responsive className="mb-0 align-middle tabla-reservas">
          <thead><tr><th>Fecha</th><th>Hora</th><th>Cliente</th><th>Pers.</th><th>Mesa</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            {visibles.length === 0 && <tr><td colSpan={7} className="text-center text-secondary py-5">No hay reservas con esos filtros.</td></tr>}
            {visibles.map((r, i) => <FilaReserva key={r.id} r={r} mesa={mesasPorId[r.mesaId]} i={i} />)}
          </tbody>
        </Table>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 gap-2">
        <small className="text-secondary">Mostrando {visibles.length} de {reservas.length} reservas</small>
        {totalPaginas > 1 && (
          <Pagination className="mb-0" size="sm">
            <Pagination.Prev disabled={pagina === 1} onClick={() => setPagina((p) => p - 1)} />
            {Array.from({ length: totalPaginas }, (_, i) => i + 1)
              .filter((n) => n === 1 || n === totalPaginas || Math.abs(n - pagina) <= 1)
              .map((n, idx, arr) => (
                <span key={n} className="d-flex">
                  {idx > 0 && n - arr[idx - 1] > 1 && <Pagination.Ellipsis disabled />}
                  <Pagination.Item active={n === pagina} onClick={() => setPagina(n)}>{n}</Pagination.Item>
                </span>
              ))}
            <Pagination.Next disabled={pagina === totalPaginas} onClick={() => setPagina((p) => p + 1)} />
          </Pagination>
        )}
      </div>
    </>
  );
}
