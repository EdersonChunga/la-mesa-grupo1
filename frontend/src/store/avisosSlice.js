import { createSlice, nanoid } from '@reduxjs/toolkit';

// Notificaciones tipo "toast" (Reserva guardada, Nueva reserva recibida, etc.)
const avisosSlice = createSlice({
  name: 'avisos',
  initialState: { lista: [] },
  reducers: {
    agregarAviso: {
      reducer: (state, action) => { state.lista.push(action.payload); },
      prepare: (texto, tipo = 'success') => ({ payload: { id: nanoid(), texto, tipo } }),
    },
    quitarAviso: (state, action) => { state.lista = state.lista.filter((a) => a.id !== action.payload); },
  },
});

export const { agregarAviso, quitarAviso } = avisosSlice.actions;
export const avisosReducer = avisosSlice.reducer;
