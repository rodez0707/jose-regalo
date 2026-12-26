import { useEffect, useState } from 'react';
import type { FlowerDefinition, FlowerPalette } from '../../domain/types';

export interface DedicationCardProps {
  readonly flower: FlowerDefinition | null;
  readonly palette: FlowerPalette | null;
  readonly onClose: () => void;
}

function PhotocardPlaceholder({
  accentToken,
  photoSrc,
}: {
  readonly accentToken: string;
  readonly photoSrc: string;
}) {
  const filename = photoSrc.split('/').pop() ?? 'foto.jpg';

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
      <div
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-secondary) 82%, transparent)',
          border: '1px solid var(--border-subtle)',
          color: accentToken,
        }}
        aria-hidden="true"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect width="18" height="18" x="3" y="3" rx="3" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
      </div>
      <span
        className="text-xs font-semibold tracking-wide"
        style={{ color: 'var(--text-secondary)' }}
      >
        Tu foto aquí
      </span>
      <span
        className="mt-1 text-[10px] font-medium break-all"
        style={{ color: 'var(--text-muted)' }}
      >
        public/recuerdos/{filename}
      </span>
    </div>
  );
}

export function DedicationCard({ flower, palette, onClose }: DedicationCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const photoSrc = flower?.dedication?.photoSrc ?? '';

  useEffect(() => {
    setImageFailed(false);
  }, [photoSrc]);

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

  const resolvedPhotoSrc = dedication.photoSrc
    ? `${import.meta.env.BASE_URL}${dedication.photoSrc.replace(/^\//, '')}`
    : '';

  return (
    <div
      className="dedication-backdrop-enter fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-6"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-primary) 54%, transparent)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="memory-title"
      onClick={onClose}
    >
      <article
        className="dedication-card-enter glass-surface relative flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl p-5 sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Discrete close button in top-right corner */}
        <button
          type="button"
          onClick={onClose}
          className="glass-pill absolute top-4 right-4 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
          aria-label="Cerrar recuerdo"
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

        {/* Responsive layout: stacked on mobile (photocard top, text bottom), split 2-column on desktop */}
        <div className="flex flex-col gap-5 overflow-y-auto md:grid md:grid-cols-[248px_1fr] md:items-center md:gap-7">
          {/* LEFT (Desktop) / TOP (Mobile): Classic square pure-white photocard frame */}
          <figure
            data-theme="light"
            className="mx-auto w-full max-w-[240px] shrink-0 md:mx-0 md:max-w-none"
          >
            <div className="photocard-frame p-3 pb-8">
              <div className="photocard-well relative aspect-square w-full overflow-hidden">
                {!imageFailed && resolvedPhotoSrc ? (
                  <img
                    src={resolvedPhotoSrc}
                    alt={dedication.photoAlt}
                    className="h-full w-full object-cover"
                    onError={() => setImageFailed(true)}
                  />
                ) : (
                  <PhotocardPlaceholder
                    accentToken={palette.petalLight}
                    photoSrc={dedication.photoSrc}
                  />
                )}
              </div>

              {dedication.photoCaption && (
                <figcaption className="mt-3.5 flex items-center justify-between px-0.5">
                  <span
                    className="text-[11px] font-semibold tracking-wider uppercase"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {dedication.photoCaption}
                  </span>
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: palette.petalLight }}
                    aria-hidden="true"
                  />
                </figcaption>
              )}
            </div>
          </figure>

          {/* RIGHT (Desktop) / BOTTOM (Mobile): Structured memory info */}
          <div className="flex min-w-0 flex-col md:pr-6">
            {/* Row 1: Memory Name + purely visual Date button beside it */}
            <header className="flex flex-wrap items-center gap-2.5 pr-8 md:pr-0">
              <h2
                id="memory-title"
                className="text-xl font-bold leading-snug tracking-tight sm:text-2xl"
                style={{ color: 'var(--text-primary)' }}
              >
                {dedication.title}
              </h2>

              <span
                className="memory-date-badge inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide"
                aria-label={`Fecha del recuerdo: ${dedication.date}`}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="18" height="18" x="3" y="4" rx="2" />
                  <path d="M16 2v4" />
                  <path d="M8 2v4" />
                  <path d="M3 10h18" />
                </svg>
                <span>{dedication.date}</span>
              </span>
            </header>

            <div
              className="my-4 h-px w-full"
              style={{ backgroundColor: 'var(--border-subtle)' }}
              aria-hidden="true"
            />

            {/* Row 2: Memory Story */}
            <p
              className="text-sm leading-relaxed font-normal sm:text-[15px]"
              style={{ color: 'var(--text-secondary)' }}
            >
              {dedication.story}
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
