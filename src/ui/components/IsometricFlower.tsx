import { useMemo, useRef } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import {
  computeDynamicStem,
  generateLilyHeadGeometry,
  generateSoftLeafGeometry,
} from '../../domain/isometric';
import type { FlowerDefinition, FlowerPalette } from '../../domain/types';

export interface IsometricFlowerProps {
  readonly flower: FlowerDefinition;
  readonly palette: FlowerPalette;
  readonly isDiscovered: boolean;
  readonly registerStem: (flowerId: string, el: SVGPathElement | null) => void;
  readonly registerHead: (flowerId: string, el: SVGGElement | null) => void;
  readonly registerBloom: (flowerId: string, el: SVGGElement | null) => void;
  readonly registerGlow: (flowerId: string, el: SVGCircleElement | null) => void;
  readonly registerLeaf: (flowerId: string, leafId: string, el: SVGGElement | null) => void;
  readonly onActivate: (flower: FlowerDefinition) => void;
}

const TAP_DRAG_THRESHOLD_PX = 14;

export function IsometricFlower({
  flower,
  palette,
  isDiscovered,
  registerStem,
  registerHead,
  registerBloom,
  registerGlow,
  registerLeaf,
  onActivate,
}: IsometricFlowerProps) {
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const initialStem = useMemo(
    () =>
      computeDynamicStem(
        flower.baseX,
        flower.baseY,
        flower.headX,
        flower.headY,
        flower.controlOffsetX,
        flower.controlOffsetY,
        0,
        0,
        flower.leaves,
      ),
    [flower],
  );

  const lilyGeometry = useMemo(
    () => generateLilyHeadGeometry(flower.id, flower.variety, flower.radius),
    [flower],
  );

  const leafGeometries = useMemo(
    () =>
      flower.leaves.map((leaf) => ({
        config: leaf,
        geometry: generateSoftLeafGeometry(leaf),
      })),
    [flower.leaves],
  );

  const hasDedication = Boolean(flower.dedication);
  const outerLightGradId = `lily-outer-light-${flower.id}`;
  const outerShadeGradId = `lily-outer-shade-${flower.id}`;
  const innerLightGradId = `lily-inner-light-${flower.id}`;
  const innerShadeGradId = `lily-inner-shade-${flower.id}`;
  const throatGradId = `lily-throat-${flower.id}`;
  const glowGradId = `lily-glow-${flower.id}`;

  const handleHitPointerDown = (event: PointerEvent<SVGGElement>) => {
    pointerDownPosRef.current = { x: event.clientX, y: event.clientY };
  };

  const handleHitPointerUp = (event: PointerEvent<SVGGElement>) => {
    const start = pointerDownPosRef.current;
    pointerDownPosRef.current = null;
    if (!start) return;

    const dist = Math.hypot(event.clientX - start.x, event.clientY - start.y);
    if (dist <= TAP_DRAG_THRESHOLD_PX) {
      onActivate(flower);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onActivate(flower);
    }
  };

  return (
    <g data-flower-id={flower.id}>
      <defs>
        {/* Outer lily tepal soft luminous gradients */}
        <linearGradient id={outerLightGradId} x1="0%" y1="100%" x2="30%" y2="0%">
          <stop offset="0%" stopColor={palette.coreOuter} stopOpacity={0.95} />
          <stop offset="32%" stopColor={palette.petalLight} stopOpacity={0.96} />
          <stop offset="100%" stopColor={palette.petalRim} stopOpacity={0.92} />
        </linearGradient>

        <linearGradient id={outerShadeGradId} x1="0%" y1="100%" x2="70%" y2="0%">
          <stop offset="0%" stopColor={palette.petalShade} stopOpacity={0.86} />
          <stop offset="52%" stopColor={palette.petalLight} stopOpacity={0.92} />
          <stop offset="100%" stopColor={palette.petalRim} stopOpacity={0.86} />
        </linearGradient>

        {/* Inner lily tepal brighter sunlit gradients */}
        <linearGradient id={innerLightGradId} x1="0%" y1="100%" x2="25%" y2="0%">
          <stop offset="0%" stopColor={palette.coreOuter} stopOpacity={0.88} />
          <stop offset="28%" stopColor={palette.petalLight} stopOpacity={1} />
          <stop offset="100%" stopColor={palette.petalRim} stopOpacity={0.98} />
        </linearGradient>

        <linearGradient id={innerShadeGradId} x1="0%" y1="100%" x2="75%" y2="0%">
          <stop offset="0%" stopColor={palette.petalShade} stopOpacity={0.78} />
          <stop offset="48%" stopColor={palette.petalLight} stopOpacity={0.96} />
          <stop offset="100%" stopColor={palette.petalRim} stopOpacity={0.9} />
        </linearGradient>

        {/* Soft glowing lily throat */}
        <radialGradient id={throatGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.coreInner} stopOpacity={0.95} />
          <stop offset="55%" stopColor={palette.coreOuter} stopOpacity={0.75} />
          <stop offset="100%" stopColor={palette.coreOuter} stopOpacity={0} />
        </radialGradient>

        {/* Interactive / bioluminescent bloom halo */}
        <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={palette.glowToken} stopOpacity={0.62} />
          <stop offset="55%" stopColor={palette.glowToken} stopOpacity={0.2} />
          <stop offset="100%" stopColor={palette.glowToken} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Dynamic curved botanical lily stem */}
      <path
        ref={(el) => registerStem(flower.id, el)}
        data-anim="stem"
        d={initialStem.pathD}
        fill="none"
        stroke="var(--status-success)"
        strokeWidth={flower.stemThickness}
        strokeLinecap="round"
        strokeOpacity={0.9}
      />

      {/* Slender smoothly curving lily leaves attached along the dynamic Bézier stem */}
      {leafGeometries.map(({ config, geometry }, idx) => {
        const initTransform = initialStem.leafTransforms[idx];
        const transformStr = initTransform
          ? `translate(${initTransform.x.toFixed(1)}, ${initTransform.y.toFixed(1)}) rotate(${initTransform.angleDeg.toFixed(1)})`
          : undefined;

        return (
          <g
            key={config.id}
            ref={(el) => registerLeaf(flower.id, config.id, el)}
            transform={transformStr}
            aria-hidden="true"
          >
            <g data-anim="leaf-inner">
              <path
                d={geometry.leftHalfPathD}
                fill="var(--status-success)"
                fillOpacity={0.92}
              />
              <path
                d={geometry.rightHalfPathD}
                fill="var(--accent-primary)"
                fillOpacity={0.22}
              />
              <path
                d={geometry.rightHalfPathD}
                fill="var(--status-success)"
                fillOpacity={0.68}
              />
              <path
                d={geometry.veinPathD}
                fill="none"
                stroke="var(--bg-secondary)"
                strokeOpacity={0.45}
                strokeWidth={1}
                strokeLinecap="round"
              />
            </g>
          </g>
        );
      })}

      {/* Lily head: positioned and tilted dynamically by 60 FPS spring engine */}
      <g
        ref={(el) => registerHead(flower.id, el)}
        transform={`translate(${initialStem.headX.toFixed(1)}, ${initialStem.headY.toFixed(1)}) rotate(${flower.rotationDeg})`}
      >
        {/* Interactive proximity/tap glow halo */}
        <circle
          ref={(el) => registerGlow(flower.id, el)}
          cx={0}
          cy={0}
          r={flower.radius * 1.48}
          fill={`url(#${glowGradId})`}
          opacity={0}
          pointerEvents="none"
        />

        {/* Nocturnal bioluminescent ambient glow */}
        <circle
          className="bioluminescent-halo"
          cx={0}
          cy={0}
          r={flower.radius * 1.28}
          fill={`url(#${glowGradId})`}
          pointerEvents="none"
        />

        {/* Expanding circular light ripple on click/tap */}
        <circle
          data-anim={`ripple-${flower.id}`}
          cx={0}
          cy={0}
          r={flower.radius * 0.72}
          fill="none"
          stroke={palette.glowToken}
          strokeWidth={2.2}
          opacity={0}
          pointerEvents="none"
        />

        {/* Subtle pulsing luminous beacon for the 3 interactive dedication lilies */}
        {hasDedication && (
          <g data-anim="dedication-beacon" pointerEvents="none">
            <circle
              className="dedication-beacon-ring"
              cx={0}
              cy={0}
              r={flower.radius * 1.04}
              fill="none"
              stroke="var(--accent-hover)"
              strokeWidth={1.6}
              strokeDasharray={isDiscovered ? '4 6' : undefined}
              strokeLinecap="round"
            />
            <circle
              className="dedication-beacon-core"
              cx={0}
              cy={0}
              r={flower.radius * 1.16}
              fill="none"
              stroke={palette.glowToken}
              strokeWidth={1}
              strokeOpacity={0.45}
            />
          </g>
        )}

        {/* Spring bloom scale wrapper */}
        <g ref={(el) => registerBloom(flower.id, el)}>
          {/* GSAP elastic tap pulse wrapper + interactive hit region */}
          <g
            data-anim={`pulse-${flower.id}`}
            className="flower-interactive-hit"
            role="button"
            tabIndex={hasDedication ? 0 : -1}
            aria-label={
              hasDedication
                ? `${flower.label} — abrir dedicatoria`
                : `${flower.label} — interactuar con lirio`
            }
            onPointerDown={handleHitPointerDown}
            onPointerUp={handleHitPointerUp}
            onKeyDown={handleKeyDown}
          >
            {/* Soft rounded drop shadow behind the lily bloom */}
            <g transform="translate(4, 7)" opacity={0.11} pointerEvents="none">
              {lilyGeometry.petals.map((petal) => (
                <g
                  key={`shadow-${petal.id}`}
                  transform={`rotate(${petal.angleDeg.toFixed(1)})`}
                >
                  <path d={petal.fullPathD} fill="var(--text-primary)" />
                </g>
              ))}
            </g>

            {/* 6 softly rounded sculptural lily tepals (3 outer behind + 3 inner in front) */}
            {lilyGeometry.petals.map((petal) => {
              const isInner = petal.tier === 'inner';
              const lightUrl = `url(#${isInner ? innerLightGradId : outerLightGradId})`;
              const shadeUrl = `url(#${isInner ? innerShadeGradId : outerShadeGradId})`;

              return (
                <g
                  key={petal.id}
                  transform={`rotate(${petal.angleDeg.toFixed(1)})`}
                >
                  <g data-anim={`petal-${flower.id}`}>
                    {/* Left sunlit curved half */}
                    <path d={petal.leftHalfPathD} fill={lightUrl} />
                    {/* Right softly shaded curved half */}
                    <path d={petal.rightHalfPathD} fill={shadeUrl} />
                    {/* Soft translucent petal outline for silky rounded definition */}
                    <path
                      d={petal.fullPathD}
                      fill="none"
                      stroke="var(--bg-secondary)"
                      strokeOpacity={isInner ? 0.55 : 0.35}
                      strokeWidth={isInner ? 1.15 : 0.9}
                      strokeLinejoin="round"
                    />
                    {/* Delicate curved central midrib vein */}
                    <path
                      d={petal.veinPathD}
                      fill="none"
                      stroke={palette.petalRim}
                      strokeOpacity={0.58}
                      strokeWidth={1.1}
                      strokeLinecap="round"
                    />
                    {/* Botanical lily freckles near the throat */}
                    {petal.speckles.map((dot, dotIdx) => (
                      <circle
                        key={`${petal.id}-sp-${dotIdx}`}
                        cx={dot.cx}
                        cy={dot.cy}
                        r={dot.r}
                        fill={palette.petalShade}
                        fillOpacity={0.42}
                      />
                    ))}
                  </g>
                </g>
              );
            })}

            {/* Soft luminous lily throat, arching stamens with rounded pollen anthers & pistil */}
            <g data-anim={`core-${flower.id}`}>
              <circle
                cx={0}
                cy={0}
                r={lilyGeometry.throatRadius}
                fill={`url(#${throatGradId})`}
              />

              {lilyGeometry.stamens.map((stamen) => (
                <g key={stamen.id}>
                  <path
                    d={stamen.filamentPathD}
                    fill="none"
                    stroke="var(--bg-secondary)"
                    strokeOpacity={0.82}
                    strokeWidth={1.35}
                    strokeLinecap="round"
                  />
                  <ellipse
                    cx={stamen.antherX}
                    cy={stamen.antherY}
                    rx={3.4}
                    ry={1.8}
                    transform={`rotate(${stamen.antherAngleDeg.toFixed(1)} ${stamen.antherX.toFixed(1)} ${stamen.antherY.toFixed(1)})`}
                    fill={palette.coreOuter}
                    stroke="var(--bg-secondary)"
                    strokeWidth={0.55}
                    strokeOpacity={0.6}
                  />
                </g>
              ))}

              {/* Central rounded pistil */}
              <circle
                cx={0}
                cy={0}
                r={lilyGeometry.pistilRadius}
                fill={palette.coreInner}
                stroke={palette.coreOuter}
                strokeWidth={1.2}
              />

              {hasDedication && (
                <circle
                  className="dedication-beacon-core"
                  cx={0}
                  cy={0}
                  r={2.8}
                  fill="var(--accent-hover)"
                />
              )}
            </g>

            {/* Generous invisible hit circle for effortless mobile tapping */}
            <circle
              cx={0}
              cy={0}
              r={Math.max(flower.radius * 1.05, 44)}
              fill="transparent"
            />
          </g>
        </g>
      </g>
    </g>
  );
}
