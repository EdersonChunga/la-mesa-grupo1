import { createContext, use } from 'react';

export const ThemeContext = createContext({ theme: 'light', toggleTheme: () => {} });
export const useTheme = () => use(ThemeContext);
