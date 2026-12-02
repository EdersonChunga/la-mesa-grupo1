import { createContext, use } from 'react';

export const AuthContext = createContext(null);

// Hook personalizado para leer la sesión desde cualquier componente
export function useAuth() {
  const contexto = use(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de un AuthProvider');
  return contexto;
}
