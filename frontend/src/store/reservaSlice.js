import { createSlice } from '@reduxjs/toolkit';

// Estado de la reserva que el cliente va armando en los 3 pasos.
// Funciona como el "carrito de compras" del ejemplo de clase:
// cada paso agrega datos y al confirmar se envía todo junto al backend.
export const estadoInicial = {
  fecha: null,
  personas: 2,
  hora: null,
  cliente: { nombre: '', telefono: '', correo: '' },
  comentario: '',
};

const MAX_PERSONAS = 8;

const reservaSlice = createSlice({
  name: 'reserva',
  initialState: estadoInicial,
  reducers: {
    elegirFecha: (state, action) => {
      if (state.fecha !== action.payload) state.hora = null; // otro día: el horario elegido ya no vale
      state.fecha = action.payload;
    },
    sumarPersona: (state) => {
      if (state.personas < MAX_PERSONAS) { state.personas++; state.hora = null; }
    },
    restarPersona: (state) => {
      if (state.personas > 1) { state.personas--; state.hora = null; }
    },
    elegirHora: (state, action) => { state.hora = action.payload; },
    actualizarCliente: (state, action) => { state.cliente = { ...state.cliente, ...action.payload }; },
    actualizarComentario: (state, action) => { state.comentario = action.payload; },
    reiniciarReserva: () => estadoInicial,
  },
});

export const {
  elegirFecha, sumarPersona, restarPersona, elegirHora, actualizarCliente, actualizarComentario, reiniciarReserva,
} = reservaSlice.actions;
export const reservaReducer = reservaSlice.reducer;
export { MAX_PERSONAS };

// Selectores
export const seleccionarReserva = (state) => state.reserva;
export const seleccionarPasoCompleto = (paso) => (state) => {
  const r = state.reserva;
  if (paso === 1) return Boolean(r.fecha && r.personas);
  if (paso === 2) return Boolean(r.fecha && r.hora);
  return false;
};
