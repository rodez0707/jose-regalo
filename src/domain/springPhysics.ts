import type {
  AmbientParticle,
  AmbientParticleConfig,
  BurstParticle,
  CssColorToken,
  FlowerDefinition,
  FlowerSpringState,
  PointerKinematics,
  SpringPhysicsConfig,
} from './types';

export const SCENE_WIDTH = 800;
export const SCENE_HEIGHT = 840;

const PARTICLE_TOKENS: readonly CssColorToken[] = [
  'var(--accent-hover)',
  'var(--accent-primary)',
  'var(--status-warning)',
  'var(--status-success)',
  'var(--status-error)',
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function createInitialSpringState(): FlowerSpringState {
  return {
    offsetX: 0,
    offsetY: 0,
    velocityX: 0,
    velocityY: 0,
    tiltDeg: 0,
    bloom: 0,
    bloomVelocity: 0,
    glow: 0,
    hoverCooldown: 0,
    isNearPointer: false,
  };
}

export interface SpringStepOutcome {
  readonly shouldSpawnProximitySparks: boolean;
}

/**
 * Pure spring-damper integration step for a single flower.
 * Combines idle organic breathing, pointer velocity wind wake, proximity repulsion,
 * and smooth petal-opening bloom spring.
 */
export function stepFlowerSpring(
  state: FlowerSpringState,
  flower: FlowerDefinition,
  pointer: PointerKinematics,
  config: SpringPhysicsConfig,
  dt: number,
  elapsedSec: number,
): SpringStepOutcome {
  const safeDt = Math.min(dt, 0.035);

  // Subtle multi-harmonic organic idle breeze
  const idleX =
    Math.sin(elapsedSec * config.idleFrequency + flower.idlePhase) * config.idleAmplitude +
    Math.cos(elapsedSec * config.idleFrequency * 0.55 + flower.idlePhase * 1.7) *
      (config.idleAmplitude * 0.45);
  const idleY =
    Math.cos(elapsedSec * config.idleFrequency * 0.8 + flower.idlePhase) *
    (config.idleAmplitude * 0.4);

  let targetBloom = 0;
  let forceX = 0;
  let forceY = 0;
  let shouldSpawnProximitySparks = false;

  if (state.hoverCooldown > 0) {
    state.hoverCooldown = Math.max(0, state.hoverCooldown - safeDt);
  }

  const currentX = flower.headX + state.offsetX;
  const currentY = flower.headY + state.offsetY;

  if (pointer.active) {
    const dx = currentX - pointer.x;
    const dy = currentY - pointer.y;
    const dist = Math.hypot(dx, dy);

    if (dist < config.pointerRadius) {
      const normalizedProximity = 1 - dist / config.pointerRadius;
      const influence = normalizedProximity * normalizedProximity;

      // Radial repulsion away from pointer
      const safeDist = Math.max(dist, 12);
      const nx = dx / safeDist;
      const ny = dy / safeDist;

      forceX += nx * config.repulsionStrength * influence * 14.5;
      forceY += ny * config.repulsionStrength * influence * 9.5;

      // Directional wind wake following pointer movement velocity
      forceX += clamp(pointer.vx, -1800, 1800) * config.windStrength * influence * 0.55;
      forceY += clamp(pointer.vy, -1800, 1800) * config.windStrength * influence * 0.36;
    }

    if (dist < config.bloomRadius) {
      const bloomProximity = 1 - dist / config.bloomRadius;
      targetBloom = clamp(0.38 + bloomProximity * 0.62, 0, 1);

      if (!state.isNearPointer && state.hoverCooldown <= 0) {
        shouldSpawnProximitySparks = true;
        state.glow = Math.max(state.glow, 0.78);
        state.hoverCooldown = 0.55;
      }
      state.isNearPointer = true;
    } else {
      state.isNearPointer = false;
    }
  } else {
    state.isNearPointer = false;
  }

  // Hooke's law restoring spring toward idle target + viscous damping
  const springForceX = (idleX - state.offsetX) * config.stiffness;
  const springForceY = (idleY - state.offsetY) * config.stiffness;

  const accelX = springForceX + forceX - state.velocityX * config.damping;
  const accelY = springForceY + forceY - state.velocityY * config.damping;

  state.velocityX += accelX * safeDt;
  state.velocityY += accelY * safeDt;

  state.offsetX += state.velocityX * safeDt;
  state.offsetY += state.velocityY * safeDt;

  // Soft clamp so sudden pointer flicks remain graceful and composed
  const displacementMag = Math.hypot(state.offsetX, state.offsetY);
  if (displacementMag > config.maxDeflection) {
    const scale = config.maxDeflection / displacementMag;
    state.offsetX *= scale;
    state.offsetY *= scale;
    state.velocityX *= 0.7;
    state.velocityY *= 0.7;
  }

  // Spring for petal bloom openness (0 -> 1)
  const bloomAccel = (targetBloom - state.bloom) * 95 - state.bloomVelocity * 11;
  state.bloomVelocity += bloomAccel * safeDt;
  state.bloom = clamp(state.bloom + state.bloomVelocity * safeDt, 0, 1.2);

  // Smooth glow decay
  const targetGlow = targetBloom * 0.65;
  state.glow += (targetGlow - state.glow) * Math.min(1, safeDt * 5.2);

  // Exaggerated organic tilt response derived from sway displacement and wind velocity
  state.tiltDeg = clamp(state.offsetX * 0.52 + state.velocityX * 0.024, -42, 42);

  return { shouldSpawnProximitySparks };
}

/**
 * Applies a crisp radial impulse and light pulse when a flower is tapped or clicked.
 */
export function applyFlowerTapImpulse(
  state: FlowerSpringState,
  impulseX: number,
  impulseY: number,
): void {
  state.velocityX += clamp(impulseX, -240, 240);
  state.velocityY += clamp(impulseY, -240, 240);
  state.bloomVelocity += 5.4;
  state.glow = 1.0;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createAmbientParticles(config: AmbientParticleConfig): AmbientParticle[] {
  const rand = seededRandom(42071);
  const particles: AmbientParticle[] = [];

  for (let i = 0; i < config.count; i += 1) {
    const depth = 0.25 + rand() * 0.75;
    particles.push({
      id: `ambient-${i}`,
      x: 40 + rand() * (SCENE_WIDTH - 80),
      y: 60 + rand() * (SCENE_HEIGHT - 120),
      vx: (rand() - 0.5) * 9 * depth,
      vy: -(5 + rand() * 11) * depth,
      radius: config.minRadius + rand() * (config.maxRadius - config.minRadius),
      depth,
      phase: rand() * Math.PI * 2,
      baseOpacity: 0.2 + rand() * 0.55,
      token: PARTICLE_TOKENS[i % PARTICLE_TOKENS.length],
      shape: i % 3 === 0 ? 'petal' : 'dot',
    });
  }

  return particles;
}

export function stepAmbientParticles(
  particles: AmbientParticle[],
  dt: number,
  elapsedSec: number,
): void {
  const safeDt = Math.min(dt, 0.04);

  for (const p of particles) {
    p.x += (p.vx + Math.sin(elapsedSec * 0.8 + p.phase) * 4.5 * p.depth) * safeDt;
    p.y += p.vy * safeDt;

    if (p.y < -20) {
      p.y = SCENE_HEIGHT + 16;
    }
    if (p.x < -20) {
      p.x = SCENE_WIDTH + 16;
    } else if (p.x > SCENE_WIDTH + 20) {
      p.x = -16;
    }
  }
}

export function createBurstParticles(
  originX: number,
  originY: number,
  count: number,
  primaryToken: CssColorToken,
  secondaryToken: CssColorToken,
): BurstParticle[] {
  const results: BurstParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.85;
    const speed = 42 + Math.random() * 68;
    results.push({
      x: originX + Math.cos(angle) * 10,
      y: originY + Math.sin(angle) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 22,
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 260,
      size: 4 + Math.random() * 4.5,
      life: 0,
      maxLife: 0.65 + Math.random() * 0.35,
      token: i % 2 === 0 ? primaryToken : secondaryToken,
    });
  }
  return results;
}

export function stepBurstParticles(particles: BurstParticle[], dt: number): BurstParticle[] {
  const safeDt = Math.min(dt, 0.04);
  const alive: BurstParticle[] = [];

  for (const p of particles) {
    p.life += safeDt;
    if (p.life >= p.maxLife) continue;

    p.vx *= Math.pow(0.28, safeDt);
    p.vy = p.vy * Math.pow(0.38, safeDt) - 14 * safeDt;
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.rotation += p.vRot * safeDt;
    alive.push(p);
  }

  return alive;
}
