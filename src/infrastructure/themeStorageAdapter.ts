import type { ThemeMode, ThemeStoragePort } from '../domain/types';

const STORAGE_KEY = 'isometric-bouquet-theme';

function isValidTheme(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

export const themeStorageAdapter: ThemeStoragePort = {
  load(fallback: ThemeMode): ThemeMode {
    if (typeof window === 'undefined') return fallback;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return isValidTheme(saved) ? saved : fallback;
    } catch {
      return fallback;
    }
  },

  save(theme: ThemeMode): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota or private mode restrictions
    }
  },

  applyToDocument(theme: ThemeMode): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);

    const computedBg = getComputedStyle(root).getPropertyValue('--bg-primary').trim();
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme && computedBg) {
      metaTheme.setAttribute('content', computedBg);
    }
  },
};
