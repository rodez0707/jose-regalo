import { useCallback, useMemo, useState } from 'react';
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

export function BouquetExperience({
  config,
  theme,
  haptics,
  onToggleTheme,
}: BouquetExperienceProps) {
  const [selectedFlower, setSelectedFlower] = useState<FlowerDefinition | null>(null);
  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(() => new Set());

  const totalDedications = useMemo(
    () => config.flowers.filter((flower) => Boolean(flower.dedication)).length,
    [config.flowers],
  );

  const handleSelectDedication = useCallback((flower: FlowerDefinition) => {
    setSelectedFlower(flower);
    setDiscoveredIds((prev) => {
      if (prev.has(flower.id)) return prev;
      const next = new Set(prev);
      next.add(flower.id);
      return next;
    });
  }, []);

  const handleCloseDedication = useCallback(() => {
    setSelectedFlower(null);
  }, []);

  const engine = useBouquetEngine({
    config,
    haptics,
    onSelectDedication: handleSelectDedication,
  });

  const selectedPalette = selectedFlower
    ? config.palettes[selectedFlower.paletteKey]
    : null;

  return (
    <main className="bouquet-stage garden-arrive-enter">
      <IsometricBouquetScene
        config={config}
        theme={theme}
        engine={engine}
        discoveredIds={discoveredIds}
      />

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

      <DedicationCard
        flower={selectedFlower}
        palette={selectedPalette}
        onClose={handleCloseDedication}
      />
    </main>
  );
}
