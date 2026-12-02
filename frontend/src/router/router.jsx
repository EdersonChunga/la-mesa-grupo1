import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AdminLayout, ClienteLayout } from '../components/Layouts.jsx';
import { ProtectedRoute } from '../components/ProtectedRoute.jsx';

// Páginas del cliente
import Inicio from '../pages/Inicio.jsx';
import Carta from '../pages/Carta.jsx';
import Login from '../pages/Login.jsx';
import Fechas from '../pages/Fechas.jsx';
import Horarios from '../pages/Horarios.jsx';
import Datos from '../pages/Datos.jsx';
import Confirmacion from '../pages/Confirmacion.jsx';
import MisReservas from '../pages/MisReservas.jsx';
import CancelarMiReserva from '../pages/CancelarMiReserva.jsx';
import ErrorPage, { NoAutorizado, NoEncontrado } from '../pages/ErrorPage.jsx';

// Páginas del administrador (módulo RESERVAS como el diagrama de clase).
// Optimización: React.lazy divide el build y el panel solo se descarga cuando un administrador entra.
const AdminCalendario = lazy(() => import('../pages/admin/AdminCalendario.jsx'));
const AdminDia = lazy(() => import('../pages/admin/AdminDia.jsx'));
const AdminReservas = lazy(() => import('../pages/admin/AdminReservas.jsx'));
const DetalleReserva = lazy(() => import('../pages/admin/DetalleReserva.jsx'));
const FormNuevaReserva = lazy(() => import('../pages/admin/FormNuevaReserva.jsx'));
const FormEditarReserva = lazy(() => import('../pages/admin/FormEditarReserva.jsx'));
const CancelarReserva = lazy(() => import('../pages/admin/CancelarReserva.jsx'));
const AdminMesas = lazy(() => import('../pages/admin/AdminMesas.jsx'));
const AdminPerfil = lazy(() => import('../pages/admin/AdminPerfil.jsx'));
const AdminCarta = lazy(() => import('../pages/admin/AdminCarta.jsx'));

// Loaders (GET) y actions (POST / PUT / DELETE)
import { cartaLoader, datosLoader, miReservaLoader, misReservasLoader } from '../services/loaders/clienteLoaders';
import {
  adminCartaLoader, calendarioLoader, diaLoader, formReservaLoader, mesasLoader, perfilLoader, reservaLoader, reservasLoader,
} from '../services/loaders/adminLoaders';
import { cancelarMiReservaAction, crearReservaAction } from '../services/actions/clienteActions';
import {
  cambiarEstadoAction, cancelarReservaAction, cartaAction, editarReservaAction, mesasAction, nuevaReservaAction,
} from '../services/actions/adminActions';

export const rutas = [
  // ---------- Sitio público y del cliente ----------
  {
    path: '/',
    element: <ClienteLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Inicio /> },
      { path: 'carta', element: <Carta />, loader: cartaLoader, errorElement: <ErrorPage /> },
      { path: 'login', element: <Login /> },
      { path: 'unauthorized', element: <NoAutorizado /> },
      { path: 'reservar/fecha', element: <Fechas /> },
      { path: 'reservar/horarios', element: <Horarios /> },

      // Rutas privadas del cliente (cliente o administrador)
      {
        element: <ProtectedRoute allowedRoles={['user', 'admin']} />,
        errorElement: <ErrorPage />,
        children: [
          { path: 'reservar/datos', element: <Datos />, loader: datosLoader, action: crearReservaAction },
          { path: 'reservar/confirmacion/:id', element: <Confirmacion />, loader: miReservaLoader },
          {
            path: 'mis-reservas',
            element: <MisReservas />,
            loader: misReservasLoader,
            children: [
              { path: 'cancelar/:id', element: <CancelarMiReserva />, loader: miReservaLoader, action: cancelarMiReservaAction },
            ],
          },
        ],
      },
      { path: '*', element: <NoEncontrado /> },
    ],
  },

  // ---------- Panel de administración ----------
  { path: '/admin/login', element: <Login admin />, errorElement: <ErrorPage /> },
  {
    element: <ProtectedRoute allowedRoles={['admin']} loginPath="/admin/login" />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <AdminCalendario />, loader: calendarioLoader },
          { path: 'dia', element: <AdminDia />, loader: diaLoader },
          {
            path: 'reservas',
            element: <AdminReservas />,
            loader: reservasLoader,
            children: [
              { path: 'nueva', element: <FormNuevaReserva />, loader: formReservaLoader, action: nuevaReservaAction },
              { path: ':id', element: <DetalleReserva />, loader: reservaLoader },
              { path: 'editar/:id', element: <FormEditarReserva />, loader: formReservaLoader, action: editarReservaAction },
              { path: 'cancelar/:id', element: <CancelarReserva />, loader: reservaLoader, action: cancelarReservaAction },
              { path: ':id/estado', action: cambiarEstadoAction },
            ],
          },
          { path: 'mesas', element: <AdminMesas />, loader: mesasLoader, action: mesasAction },
          { path: 'carta', element: <AdminCarta />, loader: adminCartaLoader, action: cartaAction },
          { path: 'perfil', element: <AdminPerfil />, loader: perfilLoader },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(rutas);
