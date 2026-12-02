import { render, screen } from '@testing-library/react';
import { EstadoServidor } from '../EstadoServidor.jsx';

test('solo avisa cuando el backend está caído', () => {
  const { rerender } = render(<EstadoServidor estado="ok" />);
  expect(screen.queryByTestId('aviso-servidor')).not.toBeInTheDocument();
  rerender(<EstadoServidor estado="caido" />);
  expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión con el servidor');
});
