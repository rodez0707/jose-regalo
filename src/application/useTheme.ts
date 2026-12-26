import { useCallback, useEffect, useState } from 'react';
import type { ThemeMode, ThemeStoragePort } from '../domain/types';

export interface UseThemeResult {
  readonly theme: ThemeMode;
  readonly toggleTheme: () => void;
}

export function useTheme(
  defaultTheme: ThemeMode,
  storagePort: ThemeStoragePort,
): UseThemeResult {
  const [theme, setTheme] = useState<ThemeMode>(() => storagePort.load(defaultTheme));

  useEffect(() => {
    storagePort.applyToDocument(theme);
    storagePort.save(theme);
  }, [theme, storagePort]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return { theme, toggleTheme };
}
