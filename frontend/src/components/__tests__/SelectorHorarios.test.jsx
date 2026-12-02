import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SelectorHorarios from '../SelectorHorarios.jsx';

const turnos = [
  { turno: 'almuerzo', horarios: [{ hora: '12:00', libre: true, mesasLibres: 3 }, { hora: '12:30', libre: false, mesasLibres: 0 }] },
  { turno: 'cena', horarios: [{ hora: '20:30', libre: true, mesasLibres: 1 }] },
];

test('muestra los turnos y deshabilita los horarios ocupados', () => {
  render(<SelectorHorarios turnos={turnos} valor={null} onElegir={() => {}} />);
  expect(screen.getByText('Almuerzo')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '12:30, Reservado' })).toBeDisabled();
  expect(screen.getByRole('button', { name: '12:00' })).toBeEnabled();
});

test('avisa que la fecha y hora está reservada o que quedan pocas mesas', () => {
  render(<SelectorHorarios turnos={turnos} valor={null} onElegir={() => {}} />);
  expect(screen.getByText('Reservado', { selector: '.hora-nota' })).toBeInTheDocument();
  expect(screen.getByText('Última mesa')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '12:30, Reservado' })).toHaveAttribute('title', 'Esta fecha y hora ya está reservada');
});

test('al hacer clic en un horario libre avisa al componente padre', async () => {
  const onElegir = jest.fn();
  render(<SelectorHorarios turnos={turnos} valor={null} onElegir={onElegir} />);
  await userEvent.click(screen.getByRole('button', { name: '20:30, Última mesa' }));
  expect(onElegir).toHaveBeenCalledWith('20:30');
});

test('marca el horario seleccionado', () => {
  render(<SelectorHorarios turnos={turnos} valor="12:00" onElegir={() => {}} />);
  expect(screen.getByRole('button', { name: '12:00' })).toHaveAttribute('aria-pressed', 'true');
});
