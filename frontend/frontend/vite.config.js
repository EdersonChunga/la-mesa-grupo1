import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// El FRONTEND corre en su propio puerto (5173) y consume el BACKEND (8080) por HTTP.
// Son dos procesos independientes: se pueden desplegar por separado (Netlify + Render).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const puerto = Number(env.VITE_PORT || 5173);

  return {
    plugins: [react()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: puerto,
      strictPort: true, // si el 5173 está ocupado, avisa en lugar de cambiar de puerto en silencio
      open: true,
    },
    preview: { port: 4173, strictPort: true },
    build: {
      sourcemap: false,
      chunkSizeWarningLimit: 600,
      // Separa las librerías en archivos propios para que el navegador las guarde en caché
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            ui: ['react-bootstrap'],
            estado: ['@reduxjs/toolkit', 'react-redux', 'axios'],
          },
        },
      },
    },
  };
});
