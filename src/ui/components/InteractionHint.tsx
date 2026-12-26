export interface InteractionHintProps {
  readonly defaultHint: string;
  readonly discoveredCount: number;
  readonly totalDedications: number;
}

export function InteractionHint({
  defaultHint,
  discoveredCount,
  totalDedications,
}: InteractionHintProps) {
  const showProgress = discoveredCount > 0;

  return (
    <footer className="pointer-events-none fixed right-28 bottom-5 left-4 z-10 flex items-center justify-start sm:inset-x-0 sm:bottom-6 sm:justify-center">
      <div className="glass-surface inline-flex items-center gap-2.5 rounded-full px-4 py-2">
        <span
          className="inline-block h-2 w-2 shrink-0 rounded-full"
          style={{
            backgroundColor:
              discoveredCount >= totalDedications
                ? 'var(--status-success)'
                : 'var(--accent-hover)',
          }}
          aria-hidden="true"
        />
        <p
          className="text-[11px] font-medium tracking-wide sm:text-xs"
          style={{ color: 'var(--text-secondary)' }}
        >
          {showProgress
            ? discoveredCount >= totalDedications
              ? `Has descubierto las ${totalDedications} dedicatorias del ramo`
              : `${discoveredCount} de ${totalDedications} dedicatorias descubiertas · Toca los lirios brillantes`
            : defaultHint}
        </p>
      </div>
    </footer>
  );
}
