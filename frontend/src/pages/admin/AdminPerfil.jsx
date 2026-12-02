import { Button } from 'react-bootstrap';
import { TituloAdmin } from '../../components/Layouts.jsx';
import { img } from '../../components/ui.jsx';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function AdminPerfil() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  return (
    <>
      <TituloAdmin>Perfil</TituloAdmin>
      <div className="tarjeta d-flex align-items-center gap-3 mb-4" style={{ maxWidth: 520 }}>
        <img src={img('icono.png')} alt="" width="64" height="64" className="rounded-3 avatar" />
        <div>
          <p className="fw-bold mb-1">{user.name}</p>
          <p className="text-secondary mb-0">{user.email} · Rol: {user.role === 'admin' ? 'Administrador' : 'Cliente'}</p>
        </div>
      </div>
      <div className="tarjeta" style={{ maxWidth: 520 }}>
        <h2 className="h6 fw-bold">Preferencias</h2>
        <div className="d-flex justify-content-between align-items-center py-2">
          <span>Tema {theme === 'dark' ? 'oscuro' : 'claro'}</span>
          <Button variant="outline-secondary" size="sm" onClick={toggleTheme}>Cambiar a {theme === 'dark' ? 'claro' : 'oscuro'}</Button>
        </div>
        <div className="d-flex justify-content-between align-items-center py-2 border-top">
          <span>Sesión</span>
          <Button variant="outline-danger" size="sm" onClick={logout}>Cerrar sesión</Button>
        </div>
      </div>
    </>
  );
}
