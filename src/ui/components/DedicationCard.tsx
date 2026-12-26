import { useEffect, useState } from 'react';
import type { FlowerDefinition, FlowerPalette } from '../../domain/types';

export interface DedicationCardProps {
  readonly flower: FlowerDefinition | null;
  readonly palette: FlowerPalette | null;
  readonly onClose: () => void;
}

function PhotocardPlaceholder() {
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ color: 'var(--text-muted)' }}
      aria-hidden="true"
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.55}
      >
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
      </svg>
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
        className="dedication-card-enter glass-surface relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl p-5 sm:p-7 md:max-w-4xl md:p-10"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Discrete close button in top-right corner */}
        <button
          type="button"
          onClick={onClose}
          className="glass-pill absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full md:top-6 md:right-6"
          aria-label="Cerrar recuerdo"
        >
          <svg
            width="15"
            height="15"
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

        {/* Responsive layout: stacked on mobile (photocard top, text bottom), spacious 2-column on desktop */}
        <div className="flex flex-col gap-6 overflow-y-auto md:grid md:grid-cols-[340px_1fr] md:items-center md:gap-10">
          {/* LEFT (Desktop) / TOP (Mobile): Classic pure-white square photocard frame with fluid entrance */}
          <figure
            data-theme="light"
            className="photocard-enter mx-auto w-full max-w-[250px] shrink-0 md:mx-0 md:max-w-none"
          >
            <div className="photocard-frame p-3.5 pb-12 md:p-4 md:pb-14">
              <div className="photocard-well relative aspect-square w-full overflow-hidden">
                {!imageFailed && resolvedPhotoSrc ? (
                  <img
                    src={resolvedPhotoSrc}
                    alt={dedication.photoAlt}
                    className="h-full w-full object-cover"
                    onError={() => setImageFailed(true)}
                  />
                ) : (
                  <PhotocardPlaceholder />
                )}
              </div>
            </div>
          </figure>

          {/* RIGHT (Desktop) / BOTTOM (Mobile): Title + date stacked & centered on phone, body justified */}
          <div className="memory-content-enter flex min-w-0 flex-col items-center md:items-start md:pr-8">
            {/* Row 1: Memory Name + Date centered below title on phone, beside title on desktop */}
            <header className="flex w-full flex-col items-center gap-2.5 text-center md:flex-row md:flex-wrap md:items-center md:justify-start md:gap-3 md:text-left">
              <h2
                id="memory-title"
                className="text-2xl font-bold leading-snug tracking-tight sm:text-3xl"
                style={{ color: 'var(--text-primary)' }}
              >
                {dedication.title}
              </h2>

              <span
                className="memory-date-badge inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold tracking-wide"
                aria-label={`Fecha del recuerdo: ${dedication.date}`}
              >
                <svg
                  width="13"
                  height="13"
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
              className="my-4 h-px w-full md:my-5"
              style={{ backgroundColor: 'var(--border-subtle)' }}
              aria-hidden="true"
            />

            {/* Row 2: Memory Story — justified on phone, left-aligned on desktop */}
            <p
              className="w-full text-justify text-base leading-7 font-normal sm:text-[17px] md:text-left md:text-base md:leading-8"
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
