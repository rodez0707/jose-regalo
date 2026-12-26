import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { computeDynamicStem } from '../domain/isometric';
import {
  applyFlowerTapImpulse,
  createAmbientParticles,
  createBurstParticles,
  createInitialSpringState,
  SCENE_HEIGHT,
  SCENE_WIDTH,
  stepAmbientParticles,
  stepBurstParticles,
  stepFlowerSpring,
} from '../domain/springPhysics';
import type {
  AmbientParticle,
  BouquetConfig,
  BurstParticle,
  FlowerDefinition,
  FlowerSpringState,
  HapticsPort,
  PointerKinematics,
} from '../domain/types';
import {
  createBouquetAnimationController,
  type BouquetAnimationHandle,
} from '../infrastructure/gsapIntroAdapter';

export const MAX_BURST_PARTICLES = 36;
const TAP_DRAG_THRESHOLD_PX = 24;

interface PendingFlowerTap {
  readonly flower: FlowerDefinition;
  readonly startX: number;
  readonly startY: number;
}

export interface FlowerDomNodes {
  stemPath: SVGPathElement | null;
  headGroup: SVGGElement | null;
  bloomGroup: SVGGElement | null;
  glowCircle: SVGCircleElement | null;
  leaves: Map<string, SVGGElement>;
}

export interface UseBouquetEngineParams {
  readonly config: BouquetConfig;
  readonly haptics: HapticsPort;
  readonly onSelectDedication: (flower: FlowerDefinition) => void;
}

export interface UseBouquetEngineResult {
  readonly svgRef: React.RefObject<SVGSVGElement | null>;
  readonly ambientParticles: readonly AmbientParticle[];
  readonly registerFlowerStem: (flowerId: string, el: SVGPathElement | null) => void;
  readonly registerFlowerHead: (flowerId: string, el: SVGGElement | null) => void;
  readonly registerFlowerBloom: (flowerId: string, el: SVGGElement | null) => void;
  readonly registerFlowerGlow: (flowerId: string, el: SVGCircleElement | null) => void;
  readonly registerLeaf: (flowerId: string, leafId: string, el: SVGGElement | null) => void;
  readonly registerAmbientNode: (index: number, el: SVGElement | null) => void;
  readonly registerBurstNode: (index: number, el: SVGPathElement | null) => void;
  readonly registerMeadowLayer: (layer: 'far' | 'mid' | 'near', el: SVGGElement | null) => void;
  readonly handlePointerMove: (event: ReactPointerEvent<SVGSVGElement>) => void;
  readonly handlePointerDown: (event: ReactPointerEvent<SVGSVGElement>) => void;
  readonly handlePointerUp: (event: ReactPointerEvent<SVGSVGElement>) => void;
  readonly handlePointerCancel: () => void;
  readonly handlePointerLeave: () => void;
  readonly handleFlowerPointerDown: (
    flower: FlowerDefinition,
    event: ReactPointerEvent<SVGGElement>,
  ) => void;
  readonly handleFlowerActivate: (flower: FlowerDefinition) => void;
  readonly replayIntro: () => void;
}

/**
 * Application-layer orchestration hook connecting pure domain spring physics,
 * SVG DOM updates at 60 FPS without React re-renders, GSAP intro choreography, and haptics.
 */
export function useBouquetEngine({
  config,
  haptics,
  onSelectDedication,
}: UseBouquetEngineParams): UseBouquetEngineResult {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const animControllerRef = useRef<BouquetAnimationHandle | null>(null);

  const flowerDomMapRef = useRef<Map<string, FlowerDomNodes>>(new Map());
  const ambientNodesRef = useRef<Array<SVGElement | null>>([]);
  const burstNodesRef = useRef<Array<SVGPathElement | null>>([]);
  const meadowLayersRef = useRef<Record<'far' | 'mid' | 'near', SVGGElement | null>>({
    far: null,
    mid: null,
    near: null,
  });

  const ambientParticles = useMemo(
    () => createAmbientParticles(config.particles),
    [config.particles],
  );
  const ambientStateRef = useRef<AmbientParticle[]>(ambientParticles);
  const burstParticlesRef = useRef<BurstParticle[]>([]);

  const springStatesRef = useRef<Map<string, FlowerSpringState>>(new Map());
  const pointerRef = useRef<PointerKinematics>({
    active: false,
    x: SCENE_WIDTH / 2,
    y: SCENE_HEIGHT / 2,
    vx: 0,
    vy: 0,
    normalizedX: 0,
    normalizedY: 0,
  });
  const smoothParallaxRef = useRef({ x: 0, y: 0 });
  const lastPointerTimeRef = useRef<number>(0);
  const pendingTapRef = useRef<PendingFlowerTap | null>(null);

  // Ensure every flower has an initialized spring state
  useMemo(() => {
    const map = springStatesRef.current;
    config.flowers.forEach((flower) => {
      if (!map.has(flower.id)) {
        map.set(flower.id, createInitialSpringState());
      }
    });
  }, [config.flowers]);

  const getOrCreateDomEntry = useCallback((flowerId: string): FlowerDomNodes => {
    let entry = flowerDomMapRef.current.get(flowerId);
    if (!entry) {
      entry = {
        stemPath: null,
        headGroup: null,
        bloomGroup: null,
        glowCircle: null,
        leaves: new Map(),
      };
      flowerDomMapRef.current.set(flowerId, entry);
    }
    return entry;
  }, []);

  const registerFlowerStem = useCallback(
    (flowerId: string, el: SVGPathElement | null) => {
      getOrCreateDomEntry(flowerId).stemPath = el;
    },
    [getOrCreateDomEntry],
  );

  const registerFlowerHead = useCallback(
    (flowerId: string, el: SVGGElement | null) => {
      getOrCreateDomEntry(flowerId).headGroup = el;
    },
    [getOrCreateDomEntry],
  );

  const registerFlowerBloom = useCallback(
    (flowerId: string, el: SVGGElement | null) => {
      getOrCreateDomEntry(flowerId).bloomGroup = el;
    },
    [getOrCreateDomEntry],
  );

  const registerFlowerGlow = useCallback(
    (flowerId: string, el: SVGCircleElement | null) => {
      getOrCreateDomEntry(flowerId).glowCircle = el;
    },
    [getOrCreateDomEntry],
  );

  const registerLeaf = useCallback(
    (flowerId: string, leafId: string, el: SVGGElement | null) => {
      const entry = getOrCreateDomEntry(flowerId);
      if (el) {
        entry.leaves.set(leafId, el);
      } else {
        entry.leaves.delete(leafId);
      }
    },
    [getOrCreateDomEntry],
  );

  const registerAmbientNode = useCallback((index: number, el: SVGElement | null) => {
    ambientNodesRef.current[index] = el;
  }, []);

  const registerBurstNode = useCallback((index: number, el: SVGPathElement | null) => {
    burstNodesRef.current[index] = el;
  }, []);

  const registerMeadowLayer = useCallback(
    (layer: 'far' | 'mid' | 'near', el: SVGGElement | null) => {
      meadowLayersRef.current[layer] = el;
    },
    [],
  );

  const spawnSparksForFlower = useCallback(
    (flower: FlowerDefinition, count: number) => {
      const state = springStatesRef.current.get(flower.id);
      const palette = config.palettes[flower.paletteKey];
      const originX = flower.headX + (state?.offsetX ?? 0);
      const originY = flower.headY + (state?.offsetY ?? 0);

      const newSparks = createBurstParticles(
        originX,
        originY,
        count,
        palette.petalLight,
        palette.petalRim,
      );

      const combined = [...burstParticlesRef.current, ...newSparks];
      burstParticlesRef.current = combined.slice(-MAX_BURST_PARTICLES);
    },
    [config.palettes],
  );

  const clientToSvgPoint = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const inverse = ctm.inverse();
    const x = clientX * inverse.a + clientY * inverse.c + inverse.e;
    const y = clientX * inverse.b + clientY * inverse.d + inverse.f;
    return { x, y };
  }, []);

  const updatePointerKinematics = useCallback(
    (clientX: number, clientY: number, isInitialTouch: boolean) => {
      const pt = clientToSvgPoint(clientX, clientY);
      if (!pt) return;

      const now = performance.now();
      const dt = Math.max((now - lastPointerTimeRef.current) / 1000, 0.008);
      lastPointerTimeRef.current = now;

      const prev = pointerRef.current;
      const vx = isInitialTouch ? 0 : (pt.x - prev.x) / dt;
      const vy = isInitialTouch ? 0 : (pt.y - prev.y) / dt;

      // Exponential smoothing on velocity to avoid spikes on touch events
      prev.vx = isInitialTouch ? 0 : prev.vx * 0.45 + vx * 0.55;
      prev.vy = isInitialTouch ? 0 : prev.vy * 0.45 + vy * 0.55;
      prev.x = pt.x;
      prev.y = pt.y;
      prev.active = true;
      prev.normalizedX = (pt.x / SCENE_WIDTH - 0.5) * 2;
      prev.normalizedY = (pt.y / SCENE_HEIGHT - 0.5) * 2;
    },
    [clientToSvgPoint],
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      const pending = pendingTapRef.current;
      if (pending) {
        const travel = Math.hypot(
          event.clientX - pending.startX,
          event.clientY - pending.startY,
        );
        if (travel > TAP_DRAG_THRESHOLD_PX) {
          pendingTapRef.current = null;
        }
      }
      updatePointerKinematics(event.clientX, event.clientY, false);
    },
    [updatePointerKinematics],
  );

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      updatePointerKinematics(event.clientX, event.clientY, true);
    },
    [updatePointerKinematics],
  );

  const handleFlowerPointerDown = useCallback(
    (flower: FlowerDefinition, event: ReactPointerEvent<SVGGElement>) => {
      pendingTapRef.current = {
        flower,
        startX: event.clientX,
        startY: event.clientY,
      };
    },
    [],
  );

  const handleFlowerActivate = useCallback(
    (flower: FlowerDefinition) => {
      const state = springStatesRef.current.get(flower.id);
      if (state) {
        const dirX = (flower.headX - SCENE_WIDTH / 2) * 0.65;
        applyFlowerTapImpulse(state, dirX, -85);
      }

      animControllerRef.current?.pulseFlower(flower.id);
      spawnSparksForFlower(flower, flower.dedication ? 5 : 3);

      if (flower.dedication) {
        haptics.triggerSelection();
        onSelectDedication(flower);
      } else {
        haptics.triggerSubtleBloom();
      }
    },
    [haptics, onSelectDedication, spawnSparksForFlower],
  );

  const handlePointerUp = useCallback(
    (event: ReactPointerEvent<SVGSVGElement>) => {
      const pending = pendingTapRef.current;
      pendingTapRef.current = null;

      if (pending) {
        const travel = Math.hypot(
          event.clientX - pending.startX,
          event.clientY - pending.startY,
        );
        if (travel <= TAP_DRAG_THRESHOLD_PX) {
          handleFlowerActivate(pending.flower);
        }
      }

      // Decay pointer activity smoothly on release so mobile users see spring return
      pointerRef.current.vx *= 0.25;
      pointerRef.current.vy *= 0.25;
      pointerRef.current.active = false;
    },
    [handleFlowerActivate],
  );

  const handlePointerCancel = useCallback(() => {
    pendingTapRef.current = null;
    pointerRef.current.vx *= 0.25;
    pointerRef.current.vy *= 0.25;
    pointerRef.current.active = false;
  }, []);

  const handlePointerLeave = useCallback(() => {
    pendingTapRef.current = null;
    pointerRef.current.active = false;
    pointerRef.current.vx = 0;
    pointerRef.current.vy = 0;
  }, []);

  const replayIntro = useCallback(() => {
    springStatesRef.current.forEach((state) => {
      state.offsetX = 0;
      state.offsetY = 0;
      state.velocityX = 0;
      state.velocityY = 0;
      state.bloom = 0;
      state.bloomVelocity = 0;
      state.glow = 0;
    });
    burstParticlesRef.current = [];
    animControllerRef.current?.replay();
  }, []);

  // GSAP intro controller lifecycle
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const flowerIds = config.flowers.map((f) => f.id);
    const controller = createBouquetAnimationController(svg, flowerIds);
    animControllerRef.current = controller;

    return () => {
      controller.destroy();
      animControllerRef.current = null;
    };
  }, [config.flowers]);

  // 60 FPS spring physics & particle animation loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;

      const pointer = pointerRef.current;
      // Decay velocity when pointer rests in place
      pointer.vx *= Math.pow(0.05, dt);
      pointer.vy *= Math.pow(0.05, dt);

      // Update each flower spring, stem Bézier path, leaves, bloom, and glow
      const pressedFlowerId = pendingTapRef.current?.flower.id ?? null;

      for (const flower of config.flowers) {
        const state = springStatesRef.current.get(flower.id);
        const dom = flowerDomMapRef.current.get(flower.id);
        if (!state || !dom) continue;

        // While the user is actively pressing down on this specific flower, pause radial repulsion
        // so it blooms softly under their finger instead of dodging away before pointerUp
        const effectivePointer =
          pressedFlowerId === flower.id ? { ...pointer, active: false } : pointer;

        const outcome = stepFlowerSpring(
          state,
          flower,
          effectivePointer,
          config.physics,
          dt,
          elapsedSec,
        );

        if (outcome.shouldSpawnProximitySparks) {
          spawnSparksForFlower(flower, 3);
        }

        const stem = computeDynamicStem(
          flower.baseX,
          flower.baseY,
          flower.headX,
          flower.headY,
          flower.controlOffsetX,
          flower.controlOffsetY,
          state.offsetX,
          state.offsetY,
          flower.leaves,
        );

        if (dom.stemPath) {
          dom.stemPath.setAttribute('d', stem.pathD);
        }

        for (const leaf of stem.leafTransforms) {
          const leafEl = dom.leaves.get(leaf.id);
          if (leafEl) {
            leafEl.setAttribute(
              'transform',
              `translate(${leaf.x.toFixed(1)}, ${leaf.y.toFixed(1)}) rotate(${leaf.angleDeg.toFixed(1)})`,
            );
          }
        }

        if (dom.headGroup) {
          const combinedAngle = flower.rotationDeg + state.tiltDeg + stem.tipAngleDeg * 0.36;
          dom.headGroup.setAttribute(
            'transform',
            `translate(${stem.headX.toFixed(1)}, ${stem.headY.toFixed(1)}) rotate(${combinedAngle.toFixed(1)})`,
          );
        }

        if (dom.bloomGroup) {
          const bloomScale = 1 + state.bloom * 0.24;
          dom.bloomGroup.setAttribute('transform', `scale(${bloomScale.toFixed(3)})`);
        }

        if (dom.glowCircle) {
          const glowOpacity = Math.min(0.85, state.glow * 0.72);
          const glowScale = 0.85 + state.glow * 0.45;
          dom.glowCircle.setAttribute('opacity', glowOpacity.toFixed(3));
          dom.glowCircle.setAttribute('transform', `scale(${glowScale.toFixed(3)})`);
        }
      }

      // Ambient particles with smooth pointer parallax
      const targetParallaxX = pointer.active
        ? -pointer.normalizedX * config.particles.parallaxStrength
        : Math.sin(elapsedSec * 0.35) * 6;
      const targetParallaxY = pointer.active
        ? -pointer.normalizedY * config.particles.parallaxStrength * 0.7
        : Math.cos(elapsedSec * 0.28) * 4;

      smoothParallaxRef.current.x += (targetParallaxX - smoothParallaxRef.current.x) * Math.min(1, dt * 4);
      smoothParallaxRef.current.y += (targetParallaxY - smoothParallaxRef.current.y) * Math.min(1, dt * 4);

      // Gentle depth parallax on the 3 flower-meadow landscape layers
      const meadowDepths: readonly ['far' | 'mid' | 'near', number][] = [
        ['far', 0.22],
        ['mid', 0.45],
        ['near', 0.72],
      ];
      for (const [layerKey, factor] of meadowDepths) {
        const layerEl = meadowLayersRef.current[layerKey];
        if (layerEl) {
          const mx = smoothParallaxRef.current.x * factor;
          const my = smoothParallaxRef.current.y * factor * 0.4;
          layerEl.setAttribute('transform', `translate(${mx.toFixed(1)}, ${my.toFixed(1)})`);
        }
      }

      stepAmbientParticles(ambientStateRef.current, dt, elapsedSec);

      ambientStateRef.current.forEach((p, idx) => {
        const node = ambientNodesRef.current[idx];
        if (!node) return;
        const px = p.x + smoothParallaxRef.current.x * p.depth;
        const py = p.y + smoothParallaxRef.current.y * p.depth;
        const twinkle = 0.6 + 0.4 * Math.sin(elapsedSec * 2.1 + p.phase);
        const rot = p.shape === 'petal' ? ` rotate(${(Math.sin(elapsedSec + p.phase) * 35 + 24).toFixed(1)})` : '';
        node.setAttribute('transform', `translate(${px.toFixed(1)}, ${py.toFixed(1)})${rot}`);
        node.setAttribute('opacity', (p.baseOpacity * twinkle).toFixed(3));
      });

      // Pooled burst particles on proximity/tap
      burstParticlesRef.current = stepBurstParticles(burstParticlesRef.current, dt);
      const activeBursts = burstParticlesRef.current;

      for (let i = 0; i < MAX_BURST_PARTICLES; i += 1) {
        const node = burstNodesRef.current[i];
        if (!node) continue;

        if (i < activeBursts.length) {
          const bp = activeBursts[i];
          const progress = bp.life / bp.maxLife;
          const opacity = Math.max(0, 1 - progress * progress);
          const scale = (1 - progress * 0.45) * (bp.size / 6);
          node.setAttribute('fill', bp.token);
          node.setAttribute('opacity', opacity.toFixed(3));
          node.setAttribute(
            'transform',
            `translate(${bp.x.toFixed(1)}, ${bp.y.toFixed(1)}) rotate(${bp.rotation.toFixed(1)}) scale(${scale.toFixed(2)})`,
          );
        } else {
          node.setAttribute('opacity', '0');
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [config.flowers, config.particles.parallaxStrength, config.physics, spawnSparksForFlower]);

  return {
    svgRef,
    ambientParticles,
    registerFlowerStem,
    registerFlowerHead,
    registerFlowerBloom,
    registerFlowerGlow,
    registerLeaf,
    registerAmbientNode,
    registerBurstNode,
    registerMeadowLayer,
    handlePointerMove,
    handlePointerDown,
    handlePointerUp,
    handlePointerCancel,
    handlePointerLeave,
    handleFlowerPointerDown,
    handleFlowerActivate,
    replayIntro,
  };
}
