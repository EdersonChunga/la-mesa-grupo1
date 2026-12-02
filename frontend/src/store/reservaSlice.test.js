import { crearStore } from './store';
import { actualizarCliente, elegirFecha, elegirHora, reiniciarReserva, restarPersona, sumarPersona } from './reservaSlice';
import { agregarAviso, quitarAviso } from './avisosSlice';

describe('reservaSlice (Redux Toolkit)', () => {
  test('guarda los datos de los 3 pasos', () => {
    const store = crearStore();
    store.dispatch(elegirFecha('2026-12-05'));
    store.dispatch(sumarPersona());
    store.dispatch(elegirHora('20:30'));
    store.dispatch(actualizarCliente({ nombre: 'Ana Pérez' }));
    expect(store.getState().reserva).toMatchObject({ fecha: '2026-12-05', personas: 3, hora: '20:30', cliente: { nombre: 'Ana Pérez' } });
  });

  test('cambiar de día o de personas borra el horario elegido', () => {
    const store = crearStore();
    store.dispatch(elegirFecha('2026-12-05'));
    store.dispatch(elegirHora('20:30'));
    store.dispatch(elegirFecha('2026-12-06'));
    expect(store.getState().reserva.hora).toBeNull();
    store.dispatch(elegirHora('13:00'));
    store.dispatch(sumarPersona());
    expect(store.getState().reserva.hora).toBeNull();
  });

  test('respeta los límites de 1 a 8 personas', () => {
    const store = crearStore();
    for (let i = 0; i < 20; i++) store.dispatch(sumarPersona());
    expect(store.getState().reserva.personas).toBe(8);
    for (let i = 0; i < 20; i++) store.dispatch(restarPersona());
    expect(store.getState().reserva.personas).toBe(1);
  });

  test('reiniciar deja la reserva vacía', () => {
    const store = crearStore();
    store.dispatch(elegirFecha('2026-12-05'));
    store.dispatch(reiniciarReserva());
    expect(store.getState().reserva.fecha).toBeNull();
  });
});

test('avisosSlice agrega y quita notificaciones', () => {
  const store = crearStore();
  store.dispatch(agregarAviso('Reserva guardada'));
  const [aviso] = store.getState().avisos.lista;
  expect(aviso.texto).toBe('Reserva guardada');
  store.dispatch(quitarAviso(aviso.id));
  expect(store.getState().avisos.lista).toHaveLength(0);
});
