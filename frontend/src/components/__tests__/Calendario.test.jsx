import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Calendario from '../Calendario.jsx';
import { hoyISO, mesDe, sumarDias } from '../../utils/fechas';

const hoy = hoyISO();
const mes = mesDe(hoy);

test('el cliente no puede elegir días pasados ni días llenos', async () => {
  const lleno = sumarDias(hoy, 1);
  const onElegir = jest.fn();
  render(<Calendario mes={mesDe(lleno)} valor={null} onElegir={onElegir} onCambiarMes={() => {}} conteo={{ [lleno]: { lleno: true } }} />);
  expect(screen.getByRole('button', { name: /lleno/ })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Mes anterior' })).toBeDisabled();
});

test('el administrador ve la cantidad de reservas por día', async () => {
  const onElegir = jest.fn();
  render(<Calendario modo="admin" mes={mes} valor={hoy} onElegir={onElegir} onCambiarMes={() => {}} conteo={{ [hoy]: { reservas: 12 } }} />);
  expect(screen.getByText('12 res.')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /12 reservas/ }));
  expect(onElegir).toHaveBeenCalledWith(hoy);
});

test('las flechas cambian de mes', async () => {
  const onCambiarMes = jest.fn();
  render(<Calendario mes="2027-01" valor={null} onElegir={() => {}} onCambiarMes={onCambiarMes} modo="admin" />);
  expect(screen.getByText('Enero 2027')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Mes siguiente' }));
  expect(onCambiarMes).toHaveBeenCalledWith('2027-02');
});
