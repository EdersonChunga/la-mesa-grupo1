import { authReducer, sesionVacia } from './authReducer';

test('login guarda usuario y token; logout los borra', () => {
  const user = { id: '1', name: 'Ana', role: 'user' };
  const conSesion = authReducer(sesionVacia, { type: 'login', user, token: 'abc', expiraEn: 1 });
  expect(conSesion.user).toEqual(user);
  expect(authReducer(conSesion, { type: 'logout' })).toMatchObject({ user: null, token: null, motivo: 'salida' });
});

test('expirada indica el motivo para avisar al usuario', () => {
  expect(authReducer({ ...sesionVacia, token: 'x' }, { type: 'expirada' }).motivo).toBe('expirada');
});
