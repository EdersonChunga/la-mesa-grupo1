import { validarCliente } from './Datos.jsx';

test('validarCliente exige nombre y teléfono peruano de 9 dígitos', () => {
  expect(validarCliente({ nombre: 'Ana Pérez', telefono: '987 654 321', correo: '' })).toEqual({});
  const e = validarCliente({ nombre: 'A', telefono: '12345', correo: 'malo' });
  expect(Object.keys(e)).toEqual(['nombre', 'telefono', 'correo']);
});
