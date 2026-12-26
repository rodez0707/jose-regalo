import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useBouquetEngine } from '../../application/useBouquetEngine';
import type {
  BouquetConfig,
  FlowerDefinition,
  HapticsPort,
  ThemeMode,
} from '../../domain/types';
import { ControlBar } from './ControlBar';
import { DedicationCard } from './DedicationCard';
import { InteractionHint } from './InteractionHint';
import { IsometricBouquetScene } from './IsometricBouquetScene';

export interface BouquetExperienceProps {
  readonly config: BouquetConfig;
  readonly theme: ThemeMode;
  readonly haptics: HapticsPort;
  readonly onToggleTheme: () => void;
}

type ZoomPhase = 'idle' | 'entering' | 'open' | 'exiting';

export function BouquetExperience({
  config,
  theme,
  haptics,
  onToggleTheme,
}: BouquetExperienceProps) {
  const [selectedFlower, setSelectedFlower] = useState<FlowerDefinition | null>(null);
  const [zoomPhase, setZoomPhase] = useState<ZoomPhase>('idle');
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(() => new Set());

  const cameraStageRef = useRef<HTMLDivElement | null>(null);
  const zoomPhaseRef = useRef<ZoomPhase>('idle');
  const activeZoomTlRef = useRef<gsap.core.Timeline | null>(null);

  const setPhase = useCallback((next: ZoomPhase) => {
    zoomPhaseRef.current = next;
    setZoomPhase(next);
  }, []);

  const totalDedications = useMemo(
    () => config.flowers.filter((flower) => Boolean(flower.dedication)).length,
    [config.flowers],
  );

  const handleSelectDedication = useCallback(
    (flower: FlowerDefinition) => {
      if (zoomPhaseRef.current !== 'idle') return;

      setDiscoveredIds((prev) => {
        if (prev.has(flower.id)) return prev;
        const next = new Set(prev);
        next.add(flower.id);
        return next;
      });

      const stage = cameraStageRef.current;
      if (!stage) {
        setSelectedFlower(flower);
        setPhase('open');
        return;
      }

      setPhase('entering');
      activeZoomTlRef.current?.kill();

      // Locate the exact live screen position of the tapped lily head for a true dive-in zoom
      const stageRect = stage.getBoundingClientRect();
      const headEl = stage.querySelector<SVGGElement>(`[data-anim="pulse-${flower.id}"]`);
      let pivotX = stageRect.width * 0.5;
      let pivotY = stageRect.height * 0.42;

      if (headEl) {
        const headRect = headEl.getBoundingClientRect();
        pivotX = headRect.left + headRect.width * 0.5 - stageRect.left;
        pivotY = headRect.top + headRect.height * 0.5 - stageRect.top;
      }

      gsap.set(stage, {
        transformOrigin: `${pivotX.toFixed(1)}px ${pivotY.toFixed(1)}px`,
        filter: 'blur(0px)',
      });

      const tl = gsap.timeline();

      // Smoothly dive into the heart of the selected lily with real optical blur across all browsers
      tl.to(
        stage,
        {
          scale: 3.35,
          filter: 'blur(18px)',
          duration: 0.72,
          ease: 'power3.inOut',
        },
        0,
      );

      // Reveal the frameless blurred memory overlay right as the camera enters the lily
      tl.call(
        () => {
          setSelectedFlower(flower);
          setPhase('open');
        },
        undefined,
        0.38,
      );

      activeZoomTlRef.current = tl;
    },
    [setPhase],
  );

  const handleCloseDedication = useCallback(() => {
    if (zoomPhaseRef.current !== 'open' && zoomPhaseRef.current !== 'entering') {
      return;
    }

    const stage = cameraStageRef.current;
    setPhase('exiting');
    activeZoomTlRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        if (stage) {
          gsap.set(stage, { clearProps: 'transform,transformOrigin,filter' });
        }
        setSelectedFlower(null);
        setPhase('idle');
      },
    });

    // Clear the memory overlay after its 280ms exit animation finishes
    tl.call(
      () => {
        setSelectedFlower(null);
      },
      undefined,
      0.28,
    );

    // Smoothly pull the camera back out of the lily and sharpen back to the main garden view
    if (stage) {
      tl.to(
        stage,
        {
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.72,
          ease: 'power3.out',
        },
        0.06,
      );
    }

    activeZoomTlRef.current = tl;
  }, [setPhase]);

  useEffect(() => {
    return () => {
      activeZoomTlRef.current?.kill();
    };
  }, []);

  const engine = useBouquetEngine({
    config,
    haptics,
    onSelectDedication: handleSelectDedication,
  });

  const selectedPalette = selectedFlower
    ? config.palettes[selectedFlower.paletteKey]
    : null;

  const isZoomed = zoomPhase !== 'idle';

  return (
    <main className="bouquet-stage garden-arrive-enter">
      {/* Camera zoom container wrapping the live interactive garden */}
      <div
        ref={cameraStageRef}
        className={`h-full w-full ${isZoomed ? 'pointer-events-none' : ''}`}
      >
        <IsometricBouquetScene
          config={config}
          theme={theme}
          engine={engine}
          discoveredIds={discoveredIds}
        />
      </div>

      {/* Corner UI gently hides while inside a flower memory */}
      <div
        className={`transition-opacity duration-300 ${
          isZoomed ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <ControlBar
          theme={theme}
          onToggleTheme={onToggleTheme}
          onReplay={engine.replayIntro}
        />

        <InteractionHint
          defaultHint={config.header.interactionHint}
          discoveredCount={discoveredIds.size}
          totalDedications={totalDedications}
        />
      </div>

      <DedicationCard
        flower={selectedFlower}
        palette={selectedPalette}
        isClosing={zoomPhase === 'exiting'}
        onClose={handleCloseDedication}
      />
    </main>
  );
}
