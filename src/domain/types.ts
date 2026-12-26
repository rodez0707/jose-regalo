export type ThemeMode = 'light' | 'dark';

export type CssColorToken =
  | 'var(--bg-primary)'
  | 'var(--bg-secondary)'
  | 'var(--bg-elevated)'
  | 'var(--text-primary)'
  | 'var(--text-secondary)'
  | 'var(--text-muted)'
  | 'var(--border-subtle)'
  | 'var(--border-strong)'
  | 'var(--accent-primary)'
  | 'var(--accent-hover)'
  | 'var(--accent-contrast)'
  | 'var(--status-success)'
  | 'var(--status-warning)'
  | 'var(--status-error)';

export type FlowerPaletteKey =
  | 'crimsonLily'
  | 'goldenLily'
  | 'amberLily'
  | 'pearlLily'
  | 'emeraldLily';

/**
 * Botanical lily silhouette variants (all lilies, differing in petal fullness and curve).
 */
export type LilyVariety =
  | 'imperial-lily'
  | 'stargazer-lily'
  | 'trumpet-lily'
  | 'calla-lily'
  | 'meadow-lily';

export interface FlowerPalette {
  readonly name: string;
  readonly petalLight: CssColorToken;
  readonly petalShade: CssColorToken;
  readonly petalRim: CssColorToken;
  readonly coreOuter: CssColorToken;
  readonly coreInner: CssColorToken;
  readonly glowToken: CssColorToken;
}

export interface DedicationMessage {
  readonly title: string;
  readonly date: string;
  readonly story: string;
  readonly photoSrc: string;
  readonly photoAlt: string;
  readonly photoCaption?: string;
}

export interface LeafConfig {
  readonly id: string;
  readonly t: number;
  readonly side: -1 | 1;
  readonly length: number;
  readonly width: number;
  readonly angleOffsetDeg: number;
}

export interface FlowerDefinition {
  readonly id: string;
  readonly label: string;
  readonly variety: LilyVariety;
  readonly baseX: number;
  readonly baseY: number;
  readonly headX: number;
  readonly headY: number;
  readonly controlOffsetX: number;
  readonly controlOffsetY: number;
  readonly radius: number;
  readonly rotationDeg: number;
  readonly depthLayer: number;
  readonly stemThickness: number;
  readonly paletteKey: FlowerPaletteKey;
  readonly idlePhase: number;
  readonly leaves: readonly LeafConfig[];
  readonly dedication?: DedicationMessage;
}

export interface SpringPhysicsConfig {
  readonly stiffness: number;
  readonly damping: number;
  readonly pointerRadius: number;
  readonly windStrength: number;
  readonly repulsionStrength: number;
  readonly maxDeflection: number;
  readonly bloomRadius: number;
  readonly idleAmplitude: number;
  readonly idleFrequency: number;
}

export interface AmbientParticleConfig {
  readonly count: number;
  readonly parallaxStrength: number;
  readonly minRadius: number;
  readonly maxRadius: number;
}

export interface WelcomeCopy {
  readonly eyebrow: string;
  readonly title: string;
  readonly message: string;
  readonly buttonLabel: string;
  readonly footnote: string;
}

export interface HeaderCopy {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly interactionHint: string;
}

export interface BouquetConfig {
  readonly defaultTheme: ThemeMode;
  readonly welcome: WelcomeCopy;
  readonly header: HeaderCopy;
  readonly palettes: Readonly<Record<FlowerPaletteKey, FlowerPalette>>;
  readonly flowers: readonly FlowerDefinition[];
  readonly physics: SpringPhysicsConfig;
  readonly particles: AmbientParticleConfig;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface IsoPoint3D {
  x: number;
  y: number;
  z: number;
}

export interface LilyPetalGeometry {
  readonly id: string;
  readonly tier: 'outer' | 'inner';
  readonly angleDeg: number;
  readonly fullPathD: string;
  readonly leftHalfPathD: string;
  readonly rightHalfPathD: string;
  readonly veinPathD: string;
  readonly speckles: readonly { cx: number; cy: number; r: number }[];
}

export interface LilyStamenGeometry {
  readonly id: string;
  readonly filamentPathD: string;
  readonly antherX: number;
  readonly antherY: number;
  readonly antherAngleDeg: number;
}

export interface LilyHeadGeometry {
  readonly petals: readonly LilyPetalGeometry[];
  readonly stamens: readonly LilyStamenGeometry[];
  readonly throatRadius: number;
  readonly pistilRadius: number;
}

export interface FlowerSpringState {
  offsetX: number;
  offsetY: number;
  velocityX: number;
  velocityY: number;
  tiltDeg: number;
  bloom: number;
  bloomVelocity: number;
  glow: number;
  hoverCooldown: number;
  isNearPointer: boolean;
}

export interface PointerKinematics {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  normalizedX: number;
  normalizedY: number;
}

export interface AmbientParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  depth: number;
  phase: number;
  baseOpacity: number;
  token: CssColorToken;
  shape: 'petal' | 'dot';
}

export interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  size: number;
  life: number;
  maxLife: number;
  token: CssColorToken;
}

/** Ports for Dependency Inversion (Domain defines contracts, Infrastructure implements them) */
export interface HapticsPort {
  triggerSelection(): void;
  triggerSubtleBloom(): void;
}

export interface ThemeStoragePort {
  load(fallback: ThemeMode): ThemeMode;
  save(theme: ThemeMode): void;
  applyToDocument(theme: ThemeMode): void;
}
