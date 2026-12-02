import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import Carta, { filtrarCarta } from './Carta.jsx';
import { PLATOS as BASE } from '../data/contenido.js';

// Mismos datos que devuelve GET /platos (formato del backend)
const PLATOS = BASE.map((p) => ({ id: p.id, nombre: p.nombre, descripcion: p.desc, categoria: p.categoria, precio: p.precio, imagen: p.img || '', etiquetas: p.etiquetas, disponible: true }));
const montar = () => render(<RouterProvider router={createMemoryRouter([{ path: '/', element: <Carta />, loader: () => PLATOS }])} />);

test('filtrarCarta filtra por categoría y por texto sin importar tildes', () => {
  expect(filtrarCarta(PLATOS, 'bebidas', '').every((p) => p.categoria === 'bebidas')).toBe(true);
  expect(filtrarCarta(PLATOS, 'todos', 'LIMEÑ').map((p) => p.id)).toEqual(expect.arrayContaining(['causa', 'suspiro']));
  expect(filtrarCarta(PLATOS, 'postres', 'ceviche')).toHaveLength(0);
});

test('el usuario cambia de categoría y ve un mensaje claro cuando no hay resultados', async () => {
  montar();
  expect(await screen.findByTestId('resultados')).toHaveTextContent(`${PLATOS.length} platos`);
  await userEvent.click(screen.getByRole('tab', { name: /Postres/ }));
  expect(screen.getByRole('tab', { name: /Postres/ })).toHaveAttribute('aria-selected', 'true');
  expect(screen.getByText('Suspiro limeño')).toBeInTheDocument();
  await userEvent.type(screen.getByRole('searchbox'), 'xyz');
  expect(await screen.findByText(/No encontramos/)).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Ver toda la carta' }));
  expect(screen.getByTestId('resultados')).toHaveTextContent(`${PLATOS.length} platos`);
});
