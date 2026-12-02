import { useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeContext } from './ThemeContext';

const CLAVE = 'lamesa.tema';
const temaInicial = () => {
  try {
    const guardado = localStorage.getItem(CLAVE); // preferencia visual, no datos del negocio
    if (guardado) return guardado;
  } catch { /* sin acceso */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(temaInicial);

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme); // modo de color de Bootstrap 5.3
    try { localStorage.setItem(CLAVE, theme); } catch { /* sin acceso */ }
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const valor = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext value={valor}>{children}</ThemeContext>;
}
