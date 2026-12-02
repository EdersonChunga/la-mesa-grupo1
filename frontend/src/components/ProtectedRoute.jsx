import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Igual que en clase: autenticación (¿hay sesión?) y autorización por roles (RBAC)
export function ProtectedRoute({ allowedRoles, loginPath = '/login' }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to={`${loginPath}?desde=${encodeURIComponent(location.pathname)}`} replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <Outlet />;
}
