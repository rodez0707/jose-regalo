import type { ThemeMode } from '../../domain/types';

export interface ControlBarProps {
  readonly theme: ThemeMode;
  readonly onToggleTheme: () => void;
  readonly onReplay: () => void;
}

function SunIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function ReplayIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function ControlBar({ theme, onToggleTheme, onReplay }: ControlBarProps) {
  const isDark = theme === 'dark';

  return (
    <nav
      aria-label="Controles de atmósfera y animación"
      className="fixed right-4 bottom-4 z-20 flex items-center gap-2 sm:top-6 sm:right-6 sm:bottom-auto"
    >
      <button
        type="button"
        onClick={onReplay}
        className="glass-pill flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-semibold tracking-wide"
        aria-label="Reiniciar animación de entrada"
        title="Reiniciar animación"
      >
        <ReplayIcon />
        <span className="hidden sm:inline">Reiniciar</span>
      </button>

      <button
        type="button"
        onClick={onToggleTheme}
        className="glass-pill flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-semibold tracking-wide"
        aria-label={isDark ? 'Cambiar a luz cálida de mañana' : 'Cambiar a jardín nocturno'}
        aria-pressed={isDark}
        title={isDark ? 'Modo Día' : 'Modo Noche'}
      >
        {isDark ? <SunIcon /> : <MoonIcon />}
        <span className="hidden sm:inline">{isDark ? 'Día' : 'Noche'}</span>
      </button>
    </nav>
  );
}
