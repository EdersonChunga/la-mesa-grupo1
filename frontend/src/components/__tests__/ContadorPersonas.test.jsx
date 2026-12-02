import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContadorPersonas } from '../ui.jsx';

test('deshabilita "menos" en 1 y "más" en el máximo', () => {
  const { rerender } = render(<ContadorPersonas valor={1} max={8} onSumar={() => {}} onRestar={() => {}} />);
  expect(screen.getByRole('button', { name: 'Menos personas' })).toBeDisabled();
  rerender(<ContadorPersonas valor={8} max={8} onSumar={() => {}} onRestar={() => {}} />);
  expect(screen.getByRole('button', { name: 'Más personas' })).toBeDisabled();
});

test('llama a onSumar al presionar +', async () => {
  const onSumar = jest.fn();
  render(<ContadorPersonas valor={2} onSumar={onSumar} onRestar={() => {}} />);
  await userEvent.click(screen.getByRole('button', { name: 'Más personas' }));
  expect(onSumar).toHaveBeenCalledTimes(1);
});
