import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import Fechas from './Fechas.jsx';
import { crearStore } from '../store/store';

jest.mock('../services/reservas.service', () => ({
  obtenerResumenDelMes: () => Promise.resolve({ mes: '2026-12', dias: {} }),
}));

test('al llegar a 8 personas se ofrece la opción para grupos grandes (mejora de la prueba de usabilidad)', async () => {
  const store = crearStore({ reserva: { fecha: null, personas: 7, hora: null, cliente: { nombre: '', telefono: '', correo: '' }, comentario: '' } });
  render(<Provider store={store}><MemoryRouter><Fechas /></MemoryRouter></Provider>);
  expect(screen.queryByTestId('grupo-grande')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Más personas' }));
  expect(await screen.findByTestId('grupo-grande')).toHaveTextContent('juntamos mesas');
});
