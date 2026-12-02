import { fechaCorta, semanasDelMes, sumarDias, sumarMeses } from './fechas';

test('semanasDelMes empieza en lunes y completa semanas de 7 días', () => {
  const semanas = semanasDelMes('2026-12'); // 1 de diciembre de 2026 es martes
  expect(semanas[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  expect(semanas.every((s) => s.length === 7)).toBe(true);
});

test('sumarDias y sumarMeses cruzan de año correctamente', () => {
  expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01');
  expect(sumarMeses('2026-12', 1)).toBe('2027-01');
  expect(sumarMeses('2026-01', -1)).toBe('2025-12');
});

test('fechaCorta en español', () => {
  expect(fechaCorta('2026-12-05')).toBe('Sáb 5 dic');
});
