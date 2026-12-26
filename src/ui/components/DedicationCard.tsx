import { useEffect, useState } from 'react';
import type { FlowerDefinition, FlowerPalette } from '../../domain/types';

export interface DedicationCardProps {
  readonly flower: FlowerDefinition | null;
  readonly palette: FlowerPalette | null;
  readonly isClosing: boolean;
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

export function DedicationCard({
  flower,
  palette,
  isClosing,
  onClose,
}: DedicationCardProps) {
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
      className={`frameless-memory-backdrop fixed inset-0 z-30 flex items-center justify-center p-6 sm:p-10 ${
        isClosing ? 'dedication-backdrop-exit' : 'dedication-backdrop-enter'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="memory-title"
      onClick={onClose}
    >
      {/* Floating close button anchored cleanly to top-right viewport corner */}
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onClose();
        }}
        className="glass-pill fixed top-5 right-5 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full sm:top-7 sm:right-7"
        aria-label="Volver al jardín"
      >
        <svg
          width="16"
          height="16"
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

      {/* Frameless floating content directly over the blurred zoomed-in flower backdrop */}
      <div
        className={`flex max-h-[88dvh] w-full max-w-4xl flex-col gap-7 overflow-y-auto px-1 py-2 md:grid md:grid-cols-[340px_1fr] md:items-center md:gap-12 ${
          isClosing ? 'memory-overlay-exit' : ''
        }`}
      >
        {/* LEFT (Desktop) / TOP (Mobile): Classic pure-white square photocard */}
        <figure
          data-theme="light"
          className="photocard-enter mx-auto w-full max-w-[260px] shrink-0 md:mx-0 md:max-w-none"
          onClick={(event) => event.stopPropagation()}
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

        {/* RIGHT (Desktop) / BOTTOM (Mobile): Floating memory typography */}
        <div
          className="memory-content-enter flex min-w-0 flex-col items-center md:items-start"
          onClick={(event) => event.stopPropagation()}
        >
          <header className="flex w-full flex-col items-center gap-3 text-center md:flex-row md:flex-wrap md:items-center md:justify-start md:gap-3.5 md:text-left">
            <h2
              id="memory-title"
              className="frameless-memory-title text-2xl font-bold leading-snug tracking-tight sm:text-3xl md:text-4xl"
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
            className="my-5 h-px w-full opacity-55"
            style={{ backgroundColor: 'var(--border-subtle)' }}
            aria-hidden="true"
          />

          <p className="frameless-memory-story w-full text-justify text-base leading-7 font-medium sm:text-[17px] md:text-left md:text-lg md:leading-8">
            {dedication.story}
          </p>
        </div>
      </div>
    </div>
  );
}
