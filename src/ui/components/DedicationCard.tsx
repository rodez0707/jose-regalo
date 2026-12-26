import { useEffect } from 'react';
import type { FlowerDefinition, FlowerPalette } from '../../domain/types';

export interface DedicationCardProps {
  readonly flower: FlowerDefinition | null;
  readonly palette: FlowerPalette | null;
  readonly onClose: () => void;
}

export function DedicationCard({ flower, palette, onClose }: DedicationCardProps) {
  useEffect(() => {
    if (!flower) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [flower, onClose]);

  if (!flower || !flower.dedication || !palette) {
    return null;
  }

  const { dedication } = flower;

  return (
    <div
      className="dedication-backdrop-enter fixed inset-0 z-30 flex items-center justify-center p-5"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-primary) 46%, transparent)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dedication-title"
      onClick={onClose}
    >
      <article
        className="dedication-card-enter glass-surface relative w-full max-w-md rounded-3xl p-6 sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: palette.petalLight }}
              aria-hidden="true"
            />
            <span
              className="text-[10px] font-semibold tracking-[0.22em] uppercase"
              style={{ color: 'var(--accent-hover)' }}
            >
              {dedication.badge}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-sm font-semibold"
            aria-label="Cerrar dedicatoria"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <h2
          id="dedication-title"
          className="text-xl font-bold leading-snug tracking-tight sm:text-2xl"
          style={{ color: 'var(--text-primary)' }}
        >
          {dedication.title}
        </h2>

        <p
          className="mt-1 text-xs font-semibold tracking-wide"
          style={{ color: 'var(--text-muted)' }}
        >
          {dedication.subtitle}
        </p>

        <div
          className="my-4 h-px w-full"
          style={{ backgroundColor: 'var(--border-subtle)' }}
          aria-hidden="true"
        />

        <p
          className="text-sm leading-relaxed font-normal sm:text-[15px]"
          style={{ color: 'var(--text-secondary)' }}
        >
          {dedication.body}
        </p>

        <footer className="mt-6 flex items-center justify-between">
          <span
            className="text-xs font-semibold italic"
            style={{ color: 'var(--accent-primary)' }}
          >
            — {dedication.signature}
          </span>
          <span
            className="text-[10px] font-medium tracking-wider uppercase"
            style={{ color: 'var(--text-muted)' }}
          >
            Toca fuera para cerrar
          </span>
        </footer>
      </article>
    </div>
  );
}
