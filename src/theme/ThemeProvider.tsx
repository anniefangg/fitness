import { createContext, type ReactNode, useContext } from 'react';
import { useColorScheme } from 'react-native';

import { theme, type Theme } from './tokens';

const ThemeContext = createContext<Theme>(theme('light'));

export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return <ThemeContext.Provider value={theme(scheme)}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
