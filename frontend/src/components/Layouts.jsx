import { Suspense, useCallback, useEffect, useState } from 'react';
import { Button, Container, Nav, Navbar } from 'react-bootstrap';
import { Link, NavLink, Outlet, useLocation, useNavigate, useNavigation, useRevalidator } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Cargando, EnVivo, Foto, Logo, img } from './ui.jsx';
import { EstadoServidor } from './EstadoServidor.jsx';
import { useEstadoBackend } from '../hooks/useEstadoBackend';
import { ThemeSwitcher } from './ThemeSwitcher.jsx';
import Avisos from './Avisos.jsx';
import { useAuth } from '../contexts/AuthContext';
import { useTiempoReal } from '../hooks/useTiempoReal';
import { agregarAviso } from '../store/avisosSlice';
import { fueAccionLocal } from '../utils/ultimaAccion';
import { fechaCorta } from '../utils/fechas';

function useScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);
  return pathname;
}

/** Barra de carga superior mientras un loader o action trabaja. */
function BarraCarga() {
  const { state } = useNavigation();
  return <div className={`barra-carga ${state !== 'idle' ? 'activa' : ''}`} aria-hidden />;
}

/** Enlace "saltar al contenido" para quien navega con teclado o lector de pantalla. */
function SaltarAlContenido() {
  return <a href="#contenido" className="saltar">Saltar al contenido</a>;
}

/** Barra superior + contenido + pie del sitio del cliente. */
export function ClienteLayout() {
  const pathname = useScrollTop();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  const estadoBackend = useEstadoBackend();
  const salir = () => { logout(); navigate('/'); };
  const seccion = pathname.split('/')[1] || 'inicio';
  const enReserva = pathname.startsWith('/reservar');

  return (
    <>
      <SaltarAlContenido />
      <BarraCarga />
      <EstadoServidor estado={estadoBackend} />
      <Navbar className={`topbar sticky-top ${scrolled ? 'scrolled' : ''}`} expand="sm">
        <Container fluid className="px-3 px-lg-5">
          <Navbar.Brand as={Link} to="/" className="brand"><Logo /></Navbar.Brand>
          <Nav className="ms-auto align-items-center gap-1 flex-row flex-wrap justify-content-end">
            <Nav.Link as={NavLink} to="/carta" className="nav-anim">Carta</Nav.Link>
            <Nav.Link as={NavLink} to="/reservar/fecha" className="nav-anim">Reservar</Nav.Link>
            <Nav.Link as={NavLink} to="/mis-reservas" className="nav-anim">Mis reservas</Nav.Link>
            {user ? (
              <>
                <span className="saludo d-none d-md-inline">Hola, {user.name.split(' ')[0]}</span>
                {user.role === 'admin' && <Nav.Link as={Link} to="/admin" className="nav-anim">Panel</Nav.Link>}
                <Button variant="link" className="nav-link nav-anim" onClick={salir}>Salir</Button>
              </>
            ) : (
              <Nav.Link as={NavLink} to="/login" className="nav-anim">Ingresar</Nav.Link>
            )}
            <ThemeSwitcher className="ms-1" />
          </Nav>
        </Container>
      </Navbar>
      <main id="contenido" tabIndex={-1} key={seccion} className="page-enter"><Outlet /></main>
      {/* Botón flotante en celular: la acción principal siempre a un toque */}
      {!enReserva && <Link to="/reservar/fecha" className="fab-reservar d-sm-none" aria-label="Reservar mesa">Reservar</Link>}
      <footer className="pie-sitio">
        <Container className="py-5">
          <div className="row g-4 align-items-center">
            <div className="col-md-5"><Logo alto={52} />
              <p className="mt-3 mb-0 text-secondary">Cocina peruana · San Isidro, Lima<br />Lunes a domingo · 12:00–16:00 y 19:00–23:00</p></div>
            <div className="col-md-4 d-flex gap-2">
              {['ceviche.jpeg', 'anticuchos.jpeg', 'rocoto_relleno.jpeg'].map((f) => <Foto key={f} src={f} ratio="1x1" className="mini rounded-3" />)}
            </div>
            <div className="col-md-3 d-grid gap-2">
              <Button as={Link} to="/reservar/fecha">Reservar mesa</Button>
              <Button as={Link} to="/admin/login" variant="outline-secondary" size="sm">Acceso administración</Button>
            </div>
          </div>
        </Container>
      </footer>
      <Avisos />
    </>
  );
}

/** Contenedor de un paso: barra de progreso + columna principal + foto lateral. */
export function Paso({ titulo, paso, atras, foto, fotoTexto, children }) {
  return (
    <Container className="paso">
      <div className="row g-5 justify-content-center">
        <div className="col-lg-7" style={{ maxWidth: 680 }}>
          {atras && <Link to={atras} className="volver">‹ Atrás</Link>}
          <h1 className="h2 fw-bold mb-1">{titulo}</h1>
          {paso && (
            <>
              <p className="text-secondary mb-2">Paso {paso} de 3</p>
              <div className="progreso mb-4" role="progressbar" aria-valuenow={paso} aria-valuemin={1} aria-valuemax={3}>
                <span style={{ '--w': `${(paso / 3) * 100}%` }} />
              </div>
            </>
          )}
          {children}
        </div>
        {foto && (
          <aside className="col-lg-4 d-none d-lg-block">
            <div className="aside-foto">
              <Foto src={foto} ratio="3x4" className="rounded-4 shadow"><span className="foto-cap">{fotoTexto}</span></Foto>
            </div>
          </aside>
        )}
      </div>
    </Container>
  );
}

const MENU = [
  { to: '/admin', etiqueta: 'Calendario', icono: '▦', end: true },
  { to: '/admin/dia', etiqueta: 'Día', icono: '◷' },
  { to: '/admin/reservas', etiqueta: 'Reservas', icono: '☰' },
  { to: '/admin/mesas', etiqueta: 'Mesas', icono: '◫' },
  { to: '/admin/carta', etiqueta: 'Carta', icono: '✦' },
  { to: '/admin/perfil', etiqueta: 'Perfil', icono: '◉' },
];

export function AdminLayout() {
  const pathname = useScrollTop();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const revalidator = useRevalidator();

  // TIEMPO REAL: cuando el backend avisa un cambio, se vuelven a ejecutar los loaders de la pantalla
  const alCambiar = useCallback((evento) => {
    revalidator.revalidate();
    if (evento?.tipo === 'reserva-creada' && !fueAccionLocal()) {
      dispatch(agregarAviso(`Nueva reserva recibida${evento.fecha ? ` para el ${fechaCorta(evento.fecha)}` : ''}`, 'info'));
    }
  }, [revalidator, dispatch]);
  const conectado = useTiempoReal(alCambiar);
  const estadoBackend = useEstadoBackend();

  const salir = () => { logout(); navigate('/admin/login'); };
  const seccion = pathname.split('/')[2] || 'calendario';

  return (
    <div className="admin-shell">
      <SaltarAlContenido />
      <BarraCarga />
      <EstadoServidor estado={estadoBackend} />
      <aside className="admin-side">
        <Link to="/" className="side-logo" title="Ir al sitio"><img src={img('logo-01.png')} alt="La Mesa" /></Link>
        <Nav className="flex-column" aria-label="Menú del panel">
          {MENU.map((m) => (
            <Nav.Link key={m.to} as={NavLink} to={m.to} end={m.end}><span className="me-2" aria-hidden>{m.icono}</span>{m.etiqueta}</Nav.Link>
          ))}
        </Nav>
      </aside>
      <div className="admin-main">
        <header className="admin-top">
          <EnVivo conectado={conectado} />
          <div className="flex-grow-1" />
          <ThemeSwitcher />
          <Button as={Link} to="/admin/reservas/nueva">+ Nueva reserva</Button>
          <button type="button" className="admin-user btn btn-link" onClick={salir}>
            {user?.name} <small>· Salir</small>
          </button>
        </header>
        <main id="contenido" tabIndex={-1} key={seccion} className="admin-contenido page-enter">
          {/* Las pantallas del panel se cargan bajo demanda (React.lazy): el cliente no descarga el panel */}
          <Suspense fallback={<Cargando texto="Cargando panel…" />}><Outlet /></Suspense>
        </main>
      </div>
      <Avisos />
    </div>
  );
}

export function TituloAdmin({ children, atras, extra }) {
  return (
    <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
      {atras && <Link to={atras} className="volver mb-0">‹ Atrás</Link>}
      <h1 className="h3 fw-bold mb-0">{children}</h1>
      {extra && <div className="ms-auto d-flex flex-wrap gap-2 align-items-center">{extra}</div>}
    </div>
  );
}
