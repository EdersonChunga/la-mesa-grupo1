import { configureStore } from '@reduxjs/toolkit';
import { reservaReducer } from './reservaSlice';
import { avisosReducer } from './avisosSlice';

export const crearStore = (estadoPrevio) =>
  configureStore({
    reducer: {
      reserva: reservaReducer,
      avisos: avisosReducer,
    },
    preloadedState: estadoPrevio,
  });

export const store = crearStore();
