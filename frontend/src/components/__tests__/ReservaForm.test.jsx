import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import ReservaForm from '../ReservaForm.jsx';

const mesas = [
  { id: '3', numero: 3, capacidad: 4, estado: 'activa' },
  { id: '5', numero: 5, capacidad: 4, estado: 'activa' },
  { id: '7', numero: 7, capacidad: 6, estado: 'activa' },
];
const reservas = [{ id: 'r1', fecha: '2026-12-05', hora: '19:30', mesaId: '5', estado: 'confirmada', cliente: { nombre: 'Ana' } }];

function montar() {
  const router = createMemoryRouter(
    [{ path: '/', element: <ReservaForm mesas={mesas} reservas={reservas} fechaSugerida="2026-12-05" />, action: () => null }],
    { initialEntries: ['/'] },
  );
  return render(<RouterProvider router={router} />);
}

async function llenarDatos() {
  await userEvent.type(screen.getByLabelText('Cliente'), 'Jorge Salas');
  await userEvent.type(screen.getByLabelText('Teléfono'), '987111222');
}

test('avisa el conflicto de horario en vivo y bloquea Guardar', async () => {
  montar();
  await llenarDatos();
  await userEvent.selectOptions(screen.getByLabelText('Mesa'), '5'); // la hora por defecto es 20:00
  expect(await screen.findByText('Conflicto de horario')).toBeInTheDocument();
  expect(screen.getByText(/ya tiene reserva de 19:30 a 21:00/)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
});

test('"Usar Mesa 3" resuelve el conflicto y habilita Guardar', async () => {
  montar();
  await llenarDatos();
  await userEvent.selectOptions(screen.getByLabelText('Mesa'), '5');
  await userEvent.click(await screen.findByRole('button', { name: 'Usar Mesa 3' }));
  expect(screen.queryByText('Conflicto de horario')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Guardar' })).toBeEnabled();
});

test('valida el teléfono del cliente', async () => {
  montar();
  await userEvent.type(screen.getByLabelText('Teléfono'), '123');
  await userEvent.tab();
  expect(screen.getByText(/9 dígitos/)).toBeInTheDocument();
});
