import { useMemo } from 'react';
import {
  MAX_BURST_PARTICLES,
  type UseBouquetEngineResult,
} from '../../application/useBouquetEngine';
import { useResponsiveViewBox } from '../../application/useResponsiveViewBox';
import { generateTerrariumGeometry } from '../../domain/isometric';
import type { BouquetConfig, FlowerDefinition, ThemeMode } from '../../domain/types';
import { IsometricFlower } from './IsometricFlower';
import {
  TerrariumBack,
  TerrariumFront,
  TerrariumShadow,
} from './IsometricTerrarium';
import { MeadowBackdrop } from './MeadowBackdrop';

export interface IsometricBouquetSceneProps {
  readonly config: BouquetConfig;
  readonly theme: ThemeMode;
  readonly engine: UseBouquetEngineResult;
  readonly discoveredIds: ReadonlySet<string>;
}

const BURST_SLOTS = Array.from({ length: MAX_BURST_PARTICLES }, (_, i) => i);

export function IsometricBouquetScene({
  config,
  theme,
  engine,
  discoveredIds,
}: IsometricBouquetSceneProps) {
  const { viewBox } = useResponsiveViewBox();
  const terrariumGeometry = useMemo(() => generateTerrariumGeometry(400, 538), []);

  const sortedFlowers = useMemo<readonly FlowerDefinition[]>(
    () => [...config.flowers].sort((a, b) => a.depthLayer - b.depthLayer),
    [config.flowers],
  );

  return (
    <svg
      ref={engine.svgRef}
      className="bouquet-canvas"
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Ramo de lirios interactivo sobre un campo de flores"
      onPointerMove={engine.handlePointerMove}
      onPointerDown={engine.handlePointerDown}
      onPointerUp={engine.handlePointerUp}
      onPointerCancel={engine.handlePointerCancel}
      onPointerLeave={engine.handlePointerLeave}
      onContextMenu={(event) => event.preventDefault()}
    >
      <defs>
        {/* Warm morning / bioluminescent nocturnal radial aura behind the lily bouquet */}
        <radialGradient id="scene-atmosphere-aura" cx="50%" cy="44%" r="52%">
          <stop offset="0%" stopColor="var(--accent-hover)" stopOpacity={0.22} />
          <stop offset="48%" stopColor="var(--accent-primary)" stopOpacity={0.06} />
          <stop offset="100%" stopColor="var(--bg-primary)" stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Atmospheric flower meadow backdrop with 3 parallax depth layers & orbiting sun/moon */}
      <MeadowBackdrop theme={theme} registerMeadowLayer={engine.registerMeadowLayer} />

      {/* Warm sunlit / nocturnal radiant aura around the bouquet */}
      <ellipse
        className="theme-atmosphere-glow"
        cx={400}
        cy={370}
        rx={340}
        ry={295}
        fill="url(#scene-atmosphere-aura)"
        pointerEvents="none"
      />

      {/* Ambient floating pollen & soft rounded drifting petals with pointer parallax */}
      <g aria-hidden="true" pointerEvents="none">
        {engine.ambientParticles.map((particle, idx) =>
          particle.shape === 'petal' ? (
            <ellipse
              key={particle.id}
              ref={(el) => engine.registerAmbientNode(idx, el)}
              cx={0}
              cy={0}
              rx={particle.radius * 1.45}
              ry={particle.radius * 0.72}
              fill={particle.token}
              opacity={particle.baseOpacity}
              transform={`translate(${particle.x.toFixed(1)}, ${particle.y.toFixed(1)}) rotate(28)`}
            />
          ) : (
            <circle
              key={particle.id}
              ref={(el) => engine.registerAmbientNode(idx, el)}
              cx={0}
              cy={0}
              r={particle.radius}
              fill={particle.token}
              opacity={particle.baseOpacity}
              transform={`translate(${particle.x.toFixed(1)}, ${particle.y.toFixed(1)})`}
            />
          ),
        )}
      </g>

      {/* Grounded soft cast shadow beneath the levitating rounded planter */}
      <TerrariumShadow geometry={terrariumGeometry} />

      {/* Levitating rounded isometric ceramic planter + lily bouquet */}
      <g data-anim="terrarium-float">
        {/* Back rim and soil basin sit behind the lily stems */}
        <g data-anim="terrarium-body">
          <TerrariumBack geometry={terrariumGeometry} />
        </g>

        {/* Procedurally generated stems, arching lily leaves, and rounded lilies
            Scoped to data-theme="light" so lilies keep their bright daylight colors even in dark mode */}
        <g data-theme="light">
          {sortedFlowers.map((flower) => (
            <IsometricFlower
              key={flower.id}
              flower={flower}
              palette={config.palettes[flower.paletteKey]}
              isDiscovered={discoveredIds.has(flower.id)}
              registerStem={engine.registerFlowerStem}
              registerHead={engine.registerFlowerHead}
              registerBloom={engine.registerFlowerBloom}
              registerGlow={engine.registerFlowerGlow}
              registerLeaf={engine.registerLeaf}
              onFlowerPointerDown={engine.handleFlowerPointerDown}
              onActivate={engine.handleFlowerActivate}
            />
          ))}
        </g>

        {/* Front softly rounded ceramic body overlaps the lily stem bases */}
        <g data-anim="terrarium-body" pointerEvents="none">
          <TerrariumFront geometry={terrariumGeometry} />
        </g>
      </g>

      {/* Pooled soft rounded touch / bloom spark petals */}
      <g aria-hidden="true" pointerEvents="none">
        {BURST_SLOTS.map((slotIdx) => (
          <path
            key={`burst-${slotIdx}`}
            ref={(el) => engine.registerBurstNode(slotIdx, el)}
            d="M 0 -7 C 4.2 -3.5, 4.2 3.5, 0 7 C -4.2 3.5, -4.2 -3.5, 0 -7 Z"
            fill="var(--accent-hover)"
            opacity={0}
          />
        ))}
      </g>
    </svg>
  );
}
