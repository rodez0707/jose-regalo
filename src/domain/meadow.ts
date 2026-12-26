import type { CssColorToken } from './types';

export interface MeadowBloomSilhouette {
  readonly id: string;
  readonly layer: 'far' | 'mid' | 'near';
  readonly baseX: number;
  readonly baseY: number;
  readonly stemPathD: string;
  readonly headX: number;
  readonly headY: number;
  readonly scale: number;
  readonly tiltDeg: number;
  readonly blossomToken: CssColorToken;
  readonly swayDelaySec: number;
  readonly swayDurationSec: number;
}

export interface MeadowStar {
  readonly id: string;
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly delaySec: number;
}

export interface MeadowSceneGeometry {
  readonly farHillPathD: string;
  readonly midHillPathD: string;
  readonly nearHillPathD: string;
  readonly blooms: readonly MeadowBloomSilhouette[];
  readonly stars: readonly MeadowStar[];
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const MEADOW_BLOSSOM_TOKENS: readonly CssColorToken[] = [
  'var(--accent-hover)',
  'var(--status-error)',
  'var(--status-warning)',
  'var(--bg-secondary)',
];

/**
 * Generates an atmospheric rolling flower-field landscape in SVG coordinates.
 * Spans x = -1100..1900 so the meadow fills edge-to-edge even on ultrawide displays.
 */
export function generateMeadowGeometry(): MeadowSceneGeometry {
  const rand = seededRandom(90817);

  const farHillPathD =
    'M -1200 1040 L -1200 572 C -700 508, -220 506, 260 548 C 660 584, 1200 504, 2000 564 L 2000 1040 Z';

  const midHillPathD =
    'M -1200 1040 L -1200 644 C -680 584, -180 656, 360 620 C 780 592, 1340 576, 2000 642 L 2000 1040 Z';

  const nearHillPathD =
    'M -1200 1040 L -1200 722 C -640 666, -120 742, 410 706 C 840 676, 1380 680, 2000 726 L 2000 1040 Z';

  const blooms: MeadowBloomSilhouette[] = [];

  const evalHillY = (layer: 'far' | 'mid' | 'near', x: number): number => {
    const t = (x + 1100) / 3000;
    if (layer === 'far') {
      return 552 + Math.sin(t * Math.PI * 3.8 - 0.5) * 20;
    }
    if (layer === 'mid') {
      return 628 + Math.cos(t * Math.PI * 3.4 + 0.3) * 24;
    }
    return 712 + Math.sin(t * Math.PI * 3.6 + 0.9) * 20;
  };

  const layerConfigs: readonly {
    layer: 'far' | 'mid' | 'near';
    count: number;
    minHeight: number;
    maxHeight: number;
    minScale: number;
    maxScale: number;
  }[] = [
    { layer: 'far', count: 28, minHeight: 26, maxHeight: 46, minScale: 0.45, maxScale: 0.68 },
    { layer: 'mid', count: 30, minHeight: 42, maxHeight: 74, minScale: 0.68, maxScale: 0.98 },
    { layer: 'near', count: 26, minHeight: 58, maxHeight: 94, minScale: 0.9, maxScale: 1.24 },
  ];

  layerConfigs.forEach((cfg) => {
    for (let i = 0; i < cfg.count; i += 1) {
      const rawX = -1050 + ((i + 0.25 + rand() * 0.5) / cfg.count) * 2900;
      let baseX = rawX;
      if (cfg.layer === 'near' && Math.abs(baseX - 400) < 120) {
        baseX = baseX < 400 ? baseX - 115 : baseX + 115;
      }

      const baseY = evalHillY(cfg.layer, baseX) + 8 + rand() * 22;
      const height = cfg.minHeight + rand() * (cfg.maxHeight - cfg.minHeight);
      const lean = (rand() - 0.5) * 26;
      const headX = baseX + lean;
      const headY = baseY - height;
      const ctrlX = baseX + lean * 0.35 + (rand() - 0.5) * 14;
      const ctrlY = baseY - height * 0.52;

      blooms.push({
        id: `meadow-${cfg.layer}-${i}`,
        layer: cfg.layer,
        baseX,
        baseY,
        stemPathD: `M ${baseX.toFixed(1)} ${baseY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${headX.toFixed(1)} ${headY.toFixed(1)}`,
        headX,
        headY,
        scale: cfg.minScale + rand() * (cfg.maxScale - cfg.minScale),
        tiltDeg: lean * 0.9,
        blossomToken: MEADOW_BLOSSOM_TOKENS[Math.floor(rand() * MEADOW_BLOSSOM_TOKENS.length)],
        swayDelaySec: -(rand() * 5),
        swayDurationSec: 3.8 + rand() * 2.8,
      });
    }
  });

  // Soft celestial stars spanning ultrawide sky
  const stars: MeadowStar[] = [];
  for (let i = 0; i < 42; i += 1) {
    stars.push({
      id: `star-${i}`,
      cx: -1000 + rand() * 2800,
      cy: 30 + rand() * 350,
      r: 1 + rand() * 1.9,
      delaySec: -(rand() * 4),
    });
  }

  return {
    farHillPathD,
    midHillPathD,
    nearHillPathD,
    blooms,
    stars,
  };
}
