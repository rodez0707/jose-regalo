import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import {
  generateMeadowGeometry,
  type MeadowBloomSilhouette,
} from '../../domain/meadow';
import type { ThemeMode } from '../../domain/types';

export interface MeadowBackdropProps {
  readonly theme: ThemeMode;
  readonly registerMeadowLayer: (
    layer: 'far' | 'mid' | 'near',
    el: SVGGElement | null,
  ) => void;
}

const ORBIT_PIVOT_X = 400;
const ORBIT_PIVOT_Y = 680;
const ORBIT_RADIUS = 540;
const DAY_WHEEL_MOD_DEG = 160; // Places Sun at upper-left (-20 deg) & Moon below horizon
const NIGHT_WHEEL_MOD_DEG = 20; // Places Moon at upper-right (+20 deg) & Sun below horizon

function getNextClockwiseAngle(currentDeg: number, targetModDeg: number): number {
  const currentMod = ((currentDeg % 360) + 360) % 360;
  let delta = targetModDeg - currentMod;
  if (delta <= 0) {
    delta += 360;
  }
  return currentDeg + delta;
}

/**
 * Soft miniature rounded lily blossom silhouette used across the rolling meadow hills.
 */
function MeadowLilyBlossom({ bloom }: { readonly bloom: MeadowBloomSilhouette }) {
  const stemStrokeWidth =
    bloom.layer === 'near' ? 2.4 : bloom.layer === 'mid' ? 1.8 : 1.3;
  const blossomOpacity =
    bloom.layer === 'near' ? 0.62 : bloom.layer === 'mid' ? 0.48 : 0.34;
  const stemOpacity =
    bloom.layer === 'near' ? 0.44 : bloom.layer === 'mid' ? 0.34 : 0.24;

  return (
    <g
      className="meadow-bloom-sway"
      style={{
        animationDelay: `${bloom.swayDelaySec.toFixed(2)}s`,
        animationDuration: `${bloom.swayDurationSec.toFixed(2)}s`,
      }}
    >
      <path
        d={bloom.stemPathD}
        fill="none"
        stroke="var(--meadow-stem)"
        strokeWidth={stemStrokeWidth}
        strokeLinecap="round"
        strokeOpacity={stemOpacity + 0.18}
      />

      {/* Soft rounded 3-petal side-profile lily cup (kept bright like daylight even in dark mode) */}
      <g
        data-theme="light"
        transform={`translate(${bloom.headX.toFixed(1)}, ${bloom.headY.toFixed(1)}) rotate(${bloom.tiltDeg.toFixed(1)}) scale(${bloom.scale.toFixed(2)})`}
        opacity={blossomOpacity}
      >
        <path
          d="M 0 2 C -7 -1, -13 -8, -11 -13 C -9 -16, -4 -12, 0 -4 Z"
          fill={bloom.blossomToken}
          fillOpacity={0.85}
        />
        <path
          d="M 0 2 C 7 -1, 13 -8, 11 -13 C 9 -16, 4 -12, 0 -4 Z"
          fill={bloom.blossomToken}
          fillOpacity={0.85}
        />
        <path
          d="M 0 2 C -5 -4, -5 -13, 0 -17 C 5 -13, 5 -4, 0 2 Z"
          fill={bloom.blossomToken}
        />
        <circle cx={0} cy={-5} r={2.2} fill="var(--bg-secondary)" fillOpacity={0.8} />
      </g>
    </g>
  );
}

const SUN_RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

export function MeadowBackdrop({ theme, registerMeadowLayer }: MeadowBackdropProps) {
  const meadow = useMemo(() => generateMeadowGeometry(), []);

  const celestialWheelRef = useRef<SVGGElement | null>(null);
  const initialAngleRef = useRef<number>(
    theme === 'light' ? DAY_WHEEL_MOD_DEG : NIGHT_WHEEL_MOD_DEG,
  );
  const orbitAngleRef = useRef<number>(initialAngleRef.current);
  const prevThemeRef = useRef<ThemeMode>(theme);

  const farBlooms = useMemo(
    () => meadow.blooms.filter((b) => b.layer === 'far'),
    [meadow.blooms],
  );
  const midBlooms = useMemo(
    () => meadow.blooms.filter((b) => b.layer === 'mid'),
    [meadow.blooms],
  );
  const nearBlooms = useMemo(
    () => meadow.blooms.filter((b) => b.layer === 'near'),
    [meadow.blooms],
  );

  // Slow, serene clockwise orbital rotation synchronized with the 2.5s dawn/dusk crossfade
  useEffect(() => {
    const wheel = celestialWheelRef.current;
    if (!wheel || prevThemeRef.current === theme) return;

    prevThemeRef.current = theme;
    const targetMod = theme === 'light' ? DAY_WHEEL_MOD_DEG : NIGHT_WHEEL_MOD_DEG;
    const nextAngle = getNextClockwiseAngle(orbitAngleRef.current, targetMod);
    const proxy = { angle: orbitAngleRef.current };

    const tween = gsap.to(proxy, {
      angle: nextAngle,
      duration: 2.7,
      ease: 'sine.inOut',
      onUpdate: () => {
        orbitAngleRef.current = proxy.angle;
        wheel.setAttribute(
          'transform',
          `rotate(${proxy.angle.toFixed(2)} ${ORBIT_PIVOT_X} ${ORBIT_PIVOT_Y})`,
        );
      },
    });

    return () => {
      tween.kill();
    };
  }, [theme]);

  const initialTransform = `rotate(${initialAngleRef.current} ${ORBIT_PIVOT_X} ${ORBIT_PIVOT_Y})`;

  return (
    <g data-anim="meadow-backdrop" aria-hidden="true" pointerEvents="none">
      <defs>
        {/* DAY sky gradient (sky blue) */}
        <linearGradient
          id="meadow-sky-day"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-140"
          x2="0"
          y2="620"
        >
          <stop offset="0%" stopColor="var(--day-sky-top)" stopOpacity={1} />
          <stop offset="52%" stopColor="var(--day-sky-mid)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--day-sky-horizon)" stopOpacity={1} />
        </linearGradient>

        {/* NIGHT sky gradient (deep midnight blue) */}
        <linearGradient
          id="meadow-sky-night"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-140"
          x2="0"
          y2="620"
        >
          <stop offset="0%" stopColor="var(--night-sky-top)" stopOpacity={1} />
          <stop offset="52%" stopColor="var(--night-sky-mid)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--night-sky-horizon)" stopOpacity={1} />
        </linearGradient>

        {/* Subtle sunlit / moonlit mist layers behind the central floating bouquet */}
        <radialGradient id="meadow-hero-mist-day" cx="50%" cy="42%" r="46%">
          <stop offset="0%" stopColor="var(--day-sky-horizon)" stopOpacity={0.28} />
          <stop offset="65%" stopColor="var(--day-sky-mid)" stopOpacity={0.1} />
          <stop offset="100%" stopColor="var(--day-sky-mid)" stopOpacity={0} />
        </radialGradient>

        <radialGradient id="meadow-hero-mist-night" cx="50%" cy="42%" r="46%">
          <stop offset="0%" stopColor="var(--night-sky-horizon)" stopOpacity={0.28} />
          <stop offset="65%" stopColor="var(--night-sky-mid)" stopOpacity={0.1} />
          <stop offset="100%" stopColor="var(--night-sky-mid)" stopOpacity={0} />
        </radialGradient>

        {/* DAY rolling apple-green hills */}
        <linearGradient
          id="meadow-hill-far-day"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="520"
          x2="0"
          y2="920"
        >
          <stop offset="0%" stopColor="var(--day-meadow-far)" stopOpacity={0.97} />
          <stop offset="100%" stopColor="var(--day-meadow-mid)" stopOpacity={1} />
        </linearGradient>

        <linearGradient
          id="meadow-hill-mid-day"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="580"
          x2="0"
          y2="960"
        >
          <stop offset="0%" stopColor="var(--day-meadow-mid)" stopOpacity={0.98} />
          <stop offset="100%" stopColor="var(--day-meadow-near)" stopOpacity={1} />
        </linearGradient>

        <linearGradient
          id="meadow-hill-near-day"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="660"
          x2="0"
          y2="1080"
        >
          <stop offset="0%" stopColor="var(--day-meadow-near)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--day-meadow-near)" stopOpacity={1} />
        </linearGradient>

        {/* NIGHT rolling deep moonlit hills */}
        <linearGradient
          id="meadow-hill-far-night"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="520"
          x2="0"
          y2="920"
        >
          <stop offset="0%" stopColor="var(--night-meadow-far)" stopOpacity={0.97} />
          <stop offset="100%" stopColor="var(--night-meadow-mid)" stopOpacity={1} />
        </linearGradient>

        <linearGradient
          id="meadow-hill-mid-night"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="580"
          x2="0"
          y2="960"
        >
          <stop offset="0%" stopColor="var(--night-meadow-mid)" stopOpacity={0.98} />
          <stop offset="100%" stopColor="var(--night-meadow-near)" stopOpacity={1} />
        </linearGradient>

        <linearGradient
          id="meadow-hill-near-night"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="660"
          x2="0"
          y2="1080"
        >
          <stop offset="0%" stopColor="var(--night-meadow-near)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--night-meadow-near)" stopOpacity={1} />
        </linearGradient>
      </defs>

      {/* Smoothly crossfading Day sky (base) + Night sky (overlay) */}
      <rect x={-1400} y={-1600} width={3600} height={4200} fill="url(#meadow-sky-day)" />
      <rect
        className="night-atmosphere-layer"
        x={-1400}
        y={-1600}
        width={3600}
        height={4200}
        fill="url(#meadow-sky-night)"
      />

      {/* Nocturnal starlight field (gently fades in during dusk, fades out at dawn) */}
      <g className="meadow-stars">
        {meadow.stars.map((star) => (
          <circle
            key={star.id}
            className="meadow-star-dot"
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill="var(--sun-core)"
            style={{ animationDelay: `${star.delaySec.toFixed(2)}s` }}
          />
        ))}
      </g>

      {/* Revolving celestial wheel rendered BEHIND the hills so Sun & Moon rise and set naturally */}
      <g ref={celestialWheelRef} transform={initialTransform}>
        {/* MOON (top of wheel -> rests on upper-right in Night, sets behind right hills on Day) */}
        <g
          data-theme="light"
          transform={`translate(${ORBIT_PIVOT_X}, ${ORBIT_PIVOT_Y - ORBIT_RADIUS})`}
        >
          <defs>
            <radialGradient id="meadow-moon-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--bg-secondary)" stopOpacity={0.78} />
              <stop offset="32%" stopColor="var(--sun-core)" stopOpacity={0.26} />
              <stop offset="72%" stopColor="var(--sun-core)" stopOpacity={0.07} />
              <stop offset="100%" stopColor="var(--sun-core)" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={0} cy={0} r={145} fill="url(#meadow-moon-halo)" />
          <circle cx={0} cy={0} r={28} fill="var(--bg-secondary)" fillOpacity={0.96} />
          {/* Delicate lunar craters */}
          <circle cx={-8} cy={-6} r={5} fill="var(--border-subtle)" fillOpacity={0.55} />
          <circle cx={9} cy={7} r={6.5} fill="var(--border-subtle)" fillOpacity={0.45} />
          <circle cx={6} cy={-11} r={3.2} fill="var(--border-subtle)" fillOpacity={0.4} />
        </g>

        {/* SUN (bottom of wheel -> uniform soft light-yellow disc matching the moon's gentle softness) */}
        <g
          data-theme="light"
          transform={`translate(${ORBIT_PIVOT_X}, ${ORBIT_PIVOT_Y + ORBIT_RADIUS})`}
        >
          <defs>
            <radialGradient id="meadow-sun-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--sun-core)" stopOpacity={0.9} />
              <stop offset="30%" stopColor="var(--sun-halo)" stopOpacity={0.44} />
              <stop offset="68%" stopColor="var(--sun-halo)" stopOpacity={0.12} />
              <stop offset="100%" stopColor="var(--sun-halo)" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={0} cy={0} r={175} fill="url(#meadow-sun-halo)" />
          {/* Soft pale-yellow sunbeams */}
          {SUN_RAY_ANGLES.map((angle) => (
            <line
              key={angle}
              x1={0}
              y1={-40}
              x2={0}
              y2={-54}
              transform={`rotate(${angle})`}
              stroke="var(--sun-core)"
              strokeWidth={3}
              strokeLinecap="round"
              strokeOpacity={0.78}
            />
          ))}
          <circle cx={0} cy={0} r={31} fill="var(--sun-core)" fillOpacity={0.98} />
        </g>
      </g>

      {/* FAR MEADOW LAYER (Day base + smoothly crossfading Night overlay) */}
      <g ref={(el) => registerMeadowLayer('far', el)}>
        <path d={meadow.farHillPathD} fill="url(#meadow-hill-far-day)" />
        <path
          className="night-atmosphere-layer"
          d={meadow.farHillPathD}
          fill="url(#meadow-hill-far-night)"
        />
        {farBlooms.map((bloom) => (
          <MeadowLilyBlossom key={bloom.id} bloom={bloom} />
        ))}
      </g>

      {/* MID MEADOW LAYER */}
      <g ref={(el) => registerMeadowLayer('mid', el)}>
        <path d={meadow.midHillPathD} fill="url(#meadow-hill-mid-day)" />
        <path
          className="night-atmosphere-layer"
          d={meadow.midHillPathD}
          fill="url(#meadow-hill-mid-night)"
        />
        {midBlooms.map((bloom) => (
          <MeadowLilyBlossom key={bloom.id} bloom={bloom} />
        ))}
      </g>

      {/* NEAR MEADOW LAYER */}
      <g ref={(el) => registerMeadowLayer('near', el)}>
        <path d={meadow.nearHillPathD} fill="url(#meadow-hill-near-day)" />
        <path
          className="night-atmosphere-layer"
          d={meadow.nearHillPathD}
          fill="url(#meadow-hill-near-night)"
        />
        {nearBlooms.map((bloom) => (
          <MeadowLilyBlossom key={bloom.id} bloom={bloom} />
        ))}
      </g>

      {/* Soft atmospheric veil behind the floating bouquet (crossfading smoothly Day <-> Night) */}
      <ellipse
        className="day-atmosphere-layer"
        cx={400}
        cy={410}
        rx={360}
        ry={320}
        fill="url(#meadow-hero-mist-day)"
      />
      <ellipse
        className="night-atmosphere-layer"
        cx={400}
        cy={410}
        rx={360}
        ry={320}
        fill="url(#meadow-hero-mist-night)"
      />
    </g>
  );
}
