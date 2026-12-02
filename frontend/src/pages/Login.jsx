import { useActionState, useEffect, useState } from 'react';
import { Alert, Button, Form, Nav, Spinner } from 'react-bootstrap';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Logo, img } from '../components/ui.jsx';
import { useAuth } from '../contexts/AuthContext';
import { iniciarSesion, registrarse } from '../services/auth.service';
import { mensajeDeError } from '../services/http';

const MENSAJES = {
  'Invalid email or password': 'Correo o contraseña incorrectos.',
  'Email already registered': 'Ese correo ya tiene una cuenta. Ingresa con tu contraseña.',
  'Password must contain between 8 and 72 characters': 'La contraseña debe tener al menos 8 caracteres.',
};
const traducir = (e) => { const m = mensajeDeError(e); return MENSAJES[m] || m; };

/** Login del cliente (con registro) y del administrador. Usa useActionState como en clase. */
export default function Login({ admin = false }) {
  const { user, login, motivo } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const desde = params.get('desde');
  const [modo, setModo] = useState('ingresar');

  const accion = async (_prev, formData) => {
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '');
    if (!email || !password) return { error: 'Ingresa tu correo y contraseña.' };
    try {
      if (!admin && modo === 'registro') {
        const name = String(formData.get('name') || '').trim();
        if (name.length < 3) return { error: 'Ingresa tu nombre completo.' };
        if (password !== formData.get('password2')) return { error: 'Las contraseñas no coinciden.' };
        await registrarse({ name, email, password });
      }
      const datos = await iniciarSesion(email, password);
      if (admin && datos.user.role !== 'admin') return { error: 'Esta cuenta no tiene permisos de administrador.' };
      login(datos);
      return null;
    } catch (e) {
      return { error: traducir(e) };
    }
  };
  const [estado, enviar, enviando] = useActionState(accion, null);

  // Redirección según el rol cuando ya hay sesión
  useEffect(() => {
    if (!user) return;
    if (admin) navigate(user.role === 'admin' ? (desde?.startsWith('/admin') ? desde : '/admin') : '/unauthorized', { replace: true });
    else navigate(desde || '/mis-reservas', { replace: true });
  }, [user, admin, desde, navigate]);

  const registro = !admin && modo === 'registro';

  return (
    <div className={`login ${admin ? 'login-admin' : ''}`} style={admin ? { '--bg': `url(${img('anticuchos.jpeg')})` } : undefined}>
      <div className="login-card tarjeta p-0 overflow-hidden">
        {!admin && <div className="login-foto d-none d-md-block" style={{ backgroundImage: `url(${img('pachamanca.png')})` }}><span className="foto-cap">Tu mesa te espera</span></div>}
        <div className="login-form p-4 p-md-5">
          <div className="text-center mb-4">
            <Link to="/"><Logo alto={48} /></Link>
            <p className="text-secondary mt-3 mb-0">{admin ? 'Acceso del personal' : desde === '/reservar/datos' ? 'Ingresa para confirmar tu reserva' : 'Accede para ver y gestionar tus reservas'}</p>
          </div>

          {!admin && (
            <Nav variant="pills" className="pestanas mb-4" activeKey={modo} onSelect={(k) => setModo(k)}>
              <Nav.Item><Nav.Link eventKey="ingresar">Ingresar</Nav.Link></Nav.Item>
              <Nav.Item><Nav.Link eventKey="registro">Crear cuenta</Nav.Link></Nav.Item>
            </Nav>
          )}

          {motivo === 'expirada' && <Alert variant="warning" className="py-2 small">Tu sesión expiró. Vuelve a ingresar.</Alert>}

          <Form action={enviar} key={modo}>
            {registro && (
              <Form.Group className="mb-3" controlId="name"><Form.Label className="fw-semibold">Nombre completo</Form.Label>
                <Form.Control name="name" placeholder="Ej.: Ana Pérez" autoComplete="name" required /></Form.Group>
            )}
            <Form.Group className="mb-3" controlId="email"><Form.Label className="fw-semibold">Correo electrónico</Form.Label>
              <Form.Control name="email" type="email" placeholder={admin ? 'admin@lamesa.pe' : 'tucorreo@ejemplo.com'} autoComplete="email" required /></Form.Group>
            <Form.Group className="mb-3" controlId="password"><Form.Label className="fw-semibold">Contraseña</Form.Label>
              <Form.Control name="password" type="password" placeholder={registro ? 'Mínimo 8 caracteres' : '••••••••'} autoComplete={registro ? 'new-password' : 'current-password'} required /></Form.Group>
            {registro && (
              <Form.Group className="mb-3" controlId="password2"><Form.Label className="fw-semibold">Repite la contraseña</Form.Label>
                <Form.Control name="password2" type="password" autoComplete="new-password" required /></Form.Group>
            )}

            {estado?.error && <Alert variant="danger" className="py-2 small alerta-entra" role="alert">{estado.error}</Alert>}

            <Button type="submit" className="w-100 btn-brillo" size="lg" disabled={enviando}>
              {enviando ? <><Spinner size="sm" className="me-2" />Ingresando…</> : registro ? 'Crear cuenta e ingresar' : 'Ingresar'}
            </Button>
          </Form>

          {!admin && <p className="text-center mt-4 mb-0 small">¿Solo quieres ver horarios? <Link to="/reservar/fecha">Revisa la disponibilidad</Link></p>}
          {admin && <p className="text-center mt-4 mb-0 small"><Link to="/">← Volver al sitio</Link></p>}
        </div>
      </div>
    </div>
  );
}
