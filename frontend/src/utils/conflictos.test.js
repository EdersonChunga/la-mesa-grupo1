import { estadoMesaAhora, finDeReserva, hayConflicto, mesasLibres } from './conflictos';

const reservas = [
  { id: 'a', fecha: '2026-12-05', hora: '19:30', mesaId: '5', estado: 'confirmada' },
  { id: 'b', fecha: '2026-12-05', hora: '13:00', mesaId: '3', estado: 'cancelada' },
];
const mesas = [
  { id: '1', numero: 1, capacidad: 2, estado: 'activa' },
  { id: '3', numero: 3, capacidad: 4, estado: 'activa' },
  { id: '4', numero: 4, capacidad: 4, estado: 'bloqueada' },
  { id: '5', numero: 5, capacidad: 4, estado: 'activa' },
];

describe('hayConflicto', () => {
  test('detecta choque en la misma mesa cuando los horarios se cruzan', () => {
    expect(hayConflicto({ fecha: '2026-12-05', hora: '20:00', mesaId: '5' }, reservas)?.id).toBe('a');
  });
  test('permite la misma hora en otra mesa', () => {
    expect(hayConflicto({ fecha: '2026-12-05', hora: '20:00', mesaId: '3' }, reservas)).toBeNull();
  });
  test('permite reservar cuando terminan los 90 minutos', () => {
    expect(hayConflicto({ fecha: '2026-12-05', hora: '21:00', mesaId: '5' }, reservas)).toBeNull();
  });
  test('ignora reservas canceladas (borrado lógico)', () => {
    expect(hayConflicto({ fecha: '2026-12-05', hora: '13:00', mesaId: '3' }, reservas)).toBeNull();
  });
  test('al editar no choca consigo misma', () => {
    expect(hayConflicto({ id: 'a', fecha: '2026-12-05', hora: '19:30', mesaId: '5' }, reservas)).toBeNull();
  });
});

describe('mesasLibres', () => {
  test('no ofrece mesas ocupadas, bloqueadas ni pequeñas', () => {
    const libres = mesasLibres({ fecha: '2026-12-05', hora: '20:00', personas: 3 }, mesas, reservas);
    expect(libres.map((m) => m.numero)).toEqual([3]);
  });
  test('ordena de la mesa más pequeña a la más grande', () => {
    const libres = mesasLibres({ fecha: '2026-12-06', hora: '20:00', personas: 1 }, mesas, reservas);
    expect(libres[0].capacidad).toBe(2);
  });
});

test('finDeReserva suma 90 minutos', () => {
  expect(finDeReserva('20:30')).toBe('22:00');
});

test('estadoMesaAhora distingue ocupada, pronto y libre', () => {
  const delDia = [{ id: 'x', hora: '20:00', mesaId: '5', estado: 'confirmada' }];
  expect(estadoMesaAhora(mesas[3], delDia, 20 * 60 + 30).tipo).toBe('ocupada');
  expect(estadoMesaAhora(mesas[3], delDia, 19 * 60 + 30).tipo).toBe('pronto');
  expect(estadoMesaAhora(mesas[3], delDia, 22 * 60).tipo).toBe('libre');
  expect(estadoMesaAhora(mesas[2], delDia, 20 * 60).tipo).toBe('bloqueada');
});
