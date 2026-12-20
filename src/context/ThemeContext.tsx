import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ThemeId } from '../types/brokerage';
import { isValidThemeId } from '../theme/themes';

interface ThemeContextValue {
  themeId: ThemeId;
  setThemeId: (theme: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  themeId: 'luxury-gold',
  setThemeId: () => {},
});

export function ThemeProvider({
  initialTheme = 'luxury-gold',
  children,
}: {
  initialTheme?: ThemeId;
  children: React.ReactNode;
}) {
  const [themeId, setThemeIdState] = useState<ThemeId>(
    isValidThemeId(initialTheme) ? initialTheme : 'luxury-gold'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeId);
  }, [themeId]);

  const setThemeId = useCallback((next: ThemeId) => {
    if (isValidThemeId(next)) {
      setThemeIdState(next);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ themeId, setThemeId }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
