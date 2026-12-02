import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import { ProtectedRoute } from '../ProtectedRoute.jsx';

function montar(user, ruta = '/admin') {
  return render(
    <AuthContext value={{ user, login: () => {}, logout: () => {} }}>
      <MemoryRouter initialEntries={[ruta]}>
        <Routes>
          <Route element={<ProtectedRoute allowedRoles={['admin']} loginPath="/admin/login" />}>
            <Route path="/admin" element={<p>Panel del administrador</p>} />
          </Route>
          <Route path="/admin/login" element={<p>Pantalla de login</p>} />
          <Route path="/unauthorized" element={<p>Acceso denegado</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext>,
  );
}

test('sin sesión redirige al login', () => {
  montar(null);
  expect(screen.getByText('Pantalla de login')).toBeInTheDocument();
});

test('un cliente no puede entrar al panel (autorización por rol)', () => {
  montar({ name: 'Ana', role: 'user' });
  expect(screen.getByText('Acceso denegado')).toBeInTheDocument();
});

test('el administrador sí entra', () => {
  montar({ name: 'Carla', role: 'admin' });
  expect(screen.getByText('Panel del administrador')).toBeInTheDocument();
});
