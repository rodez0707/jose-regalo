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

export interface MeadowCloud {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly opacity: number;
  readonly variant: 0 | 1 | 2;
  readonly driftDurationSec: number;
  readonly driftDelaySec: number;
}

export interface MeadowSceneGeometry {
  readonly farHillPathD: string;
  readonly midHillPathD: string;
  readonly nearHillPathD: string;
  readonly blooms: readonly MeadowBloomSilhouette[];
  readonly stars: readonly MeadowStar[];
  readonly clouds: readonly MeadowCloud[];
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
 * Extends far horizontally (-1400..2200) and vertically (down to y=2600, stars up to y=-560)
 * so both ultrawide desktops and tall portrait mobile screens render edge-to-edge without cutoffs.
 */
export function generateMeadowGeometry(): MeadowSceneGeometry {
  const rand = seededRandom(90817);

  const farHillPathD =
    'M -1400 2600 L -1400 572 C -720 508, -220 506, 260 548 C 660 584, 1240 504, 2200 564 L 2200 2600 Z';

  const midHillPathD =
    'M -1400 2600 L -1400 644 C -680 584, -180 656, 360 620 C 780 592, 1360 576, 2200 642 L 2200 2600 Z';

  const nearHillPathD =
    'M -1400 2600 L -1400 722 C -640 666, -120 742, 410 706 C 840 676, 1400 680, 2200 726 L 2200 2600 Z';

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
    yJitterMax: number;
  }[] = [
    { layer: 'far', count: 30, minHeight: 26, maxHeight: 46, minScale: 0.45, maxScale: 0.68, yJitterMax: 24 },
    { layer: 'mid', count: 34, minHeight: 42, maxHeight: 74, minScale: 0.68, maxScale: 0.98, yJitterMax: 32 },
    { layer: 'near', count: 36, minHeight: 54, maxHeight: 92, minScale: 0.88, maxScale: 1.22, yJitterMax: 185 },
  ];

  layerConfigs.forEach((cfg) => {
    for (let i = 0; i < cfg.count; i += 1) {
      const rawX = -1050 + ((i + 0.25 + rand() * 0.5) / cfg.count) * 2900;
      const baseYOffset = 8 + rand() * cfg.yJitterMax;
      let baseX = rawX;
      // Keep the upper near-crest right under the floating planter calm while allowing lower mobile foreground blooms
      if (cfg.layer === 'near' && baseYOffset < 64 && Math.abs(baseX - 400) < 115) {
        baseX = baseX < 400 ? baseX - 110 : baseX + 110;
      }

      const baseY = evalHillY(cfg.layer, baseX) + baseYOffset;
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

  // Soft celestial stars spanning both ultrawide desktop and tall portrait mobile skies
  const stars: MeadowStar[] = [];
  for (let i = 0; i < 64; i += 1) {
    stars.push({
      id: `star-${i}`,
      cx: -1000 + rand() * 2800,
      cy: -420 + rand() * 820,
      r: 1 + rand() * 1.9,
      delaySec: -(rand() * 4),
    });
  }

  // Soft fluffy cumulus clouds visible in Day mode (balanced across both mobile portrait and ultrawide desktop)
  const clouds: readonly MeadowCloud[] = [
    { id: 'cloud-far-left', x: -240, y: 150, scale: 1.12, opacity: 0.72, variant: 0, driftDurationSec: 28, driftDelaySec: -4 },
    { id: 'cloud-left-mid', x: 65, y: 265, scale: 0.88, opacity: 0.64, variant: 1, driftDurationSec: 24, driftDelaySec: -11 },
    { id: 'cloud-center-top-left', x: 245, y: 82, scale: 0.92, opacity: 0.78, variant: 2, driftDurationSec: 32, driftDelaySec: -7 },
    { id: 'cloud-center-upper', x: 468, y: 42, scale: 0.76, opacity: 0.68, variant: 0, driftDurationSec: 26, driftDelaySec: -15 },
    { id: 'cloud-center-right', x: 565, y: 192, scale: 0.96, opacity: 0.74, variant: 1, driftDurationSec: 30, driftDelaySec: -2 },
    { id: 'cloud-right-mid', x: 830, y: 118, scale: 1.18, opacity: 0.76, variant: 0, driftDurationSec: 34, driftDelaySec: -19 },
    { id: 'cloud-right-low', x: 1035, y: 278, scale: 0.9, opacity: 0.62, variant: 2, driftDurationSec: 25, driftDelaySec: -9 },
    { id: 'cloud-far-right', x: 1290, y: 165, scale: 1.08, opacity: 0.7, variant: 1, driftDurationSec: 29, driftDelaySec: -14 },
  ];

  return {
    farHillPathD,
    midHillPathD,
    nearHillPathD,
    blooms,
    stars,
    clouds,
  };
}
