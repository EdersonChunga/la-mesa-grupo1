import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import AdminCarta from './AdminCarta.jsx';

const PLATOS = [
  { id: 'a', nombre: 'Ceviche clásico', descripcion: 'Pescado fresco', categoria: 'entradas', precio: 42, disponible: true },
  { id: 'b', nombre: 'Pisco sour', descripcion: 'Bandera', categoria: 'bebidas', precio: 26, disponible: false },
];

test('el panel lista la carta del backend y filtra por categoría', async () => {
  const router = createMemoryRouter([{ path: '/', element: <AdminCarta />, loader: () => PLATOS, action: () => ({ ok: true }) }]);
  render(<RouterProvider router={router} />);
  expect(await screen.findByText('Ceviche clásico')).toBeInTheDocument();
  expect(screen.getByText('S/ 42.00')).toBeInTheDocument();
  expect(screen.getByLabelText('Mostrar Pisco sour en la carta')).not.toBeChecked();
  await userEvent.selectOptions(screen.getByLabelText('Filtrar por categoría'), 'bebidas');
  expect(screen.queryByText('Ceviche clásico')).not.toBeInTheDocument();
});
