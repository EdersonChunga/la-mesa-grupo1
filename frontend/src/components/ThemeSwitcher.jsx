import { useTheme } from '../contexts/ThemeContext';

export function ThemeSwitcher({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const oscuro = theme === 'dark';
  return (
    <button type="button" className={`tema-btn ${className}`} onClick={toggleTheme}
      aria-label={oscuro ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'} title={oscuro ? 'Tema claro' : 'Tema oscuro'}>
      <span aria-hidden>{oscuro ? '☀' : '☾'}</span>
    </button>
  );
}
