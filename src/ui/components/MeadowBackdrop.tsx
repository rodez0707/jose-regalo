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

  // Clockwise orbital transition: Moon sets behind right hills while Sun rises from left hills (and vice versa)
  useEffect(() => {
    const wheel = celestialWheelRef.current;
    if (!wheel || prevThemeRef.current === theme) return;

    prevThemeRef.current = theme;
    const targetMod = theme === 'light' ? DAY_WHEEL_MOD_DEG : NIGHT_WHEEL_MOD_DEG;
    const nextAngle = getNextClockwiseAngle(orbitAngleRef.current, targetMod);
    const proxy = { angle: orbitAngleRef.current };

    const tween = gsap.to(proxy, {
      angle: nextAngle,
      duration: 1.45,
      ease: 'power2.inOut',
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
        {/* Sky gradient anchored in scene coordinates so zenith-to-horizon looks identical on phone & desktop */}
        <linearGradient
          id="meadow-sky-grad"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="-140"
          x2="0"
          y2="620"
        >
          <stop offset="0%" stopColor="var(--sky-top)" stopOpacity={1} />
          <stop offset="52%" stopColor="var(--sky-mid)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--sky-horizon)" stopOpacity={1} />
        </linearGradient>

        {/* Subtle sunlit / moonlit mist behind the central floating bouquet */}
        <radialGradient id="meadow-hero-mist" cx="50%" cy="42%" r="46%">
          <stop offset="0%" stopColor="var(--sky-horizon)" stopOpacity={0.28} />
          <stop offset="65%" stopColor="var(--sky-mid)" stopOpacity={0.1} />
          <stop offset="100%" stopColor="var(--sky-mid)" stopOpacity={0} />
        </radialGradient>

        {/* Layered rolling apple-green (Day) / deep moonlit (Night) meadow hills */}
        <linearGradient
          id="meadow-hill-far"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="520"
          x2="0"
          y2="920"
        >
          <stop offset="0%" stopColor="var(--meadow-far)" stopOpacity={0.96} />
          <stop offset="100%" stopColor="var(--meadow-mid)" stopOpacity={0.98} />
        </linearGradient>

        <linearGradient
          id="meadow-hill-mid"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="580"
          x2="0"
          y2="960"
        >
          <stop offset="0%" stopColor="var(--meadow-mid)" stopOpacity={0.98} />
          <stop offset="100%" stopColor="var(--meadow-near)" stopOpacity={1} />
        </linearGradient>

        <linearGradient
          id="meadow-hill-near"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="660"
          x2="0"
          y2="1080"
        >
          <stop offset="0%" stopColor="var(--meadow-near)" stopOpacity={1} />
          <stop offset="100%" stopColor="var(--meadow-near)" stopOpacity={1} />
        </linearGradient>
      </defs>

      {/* Edge-to-edge atmospheric sky wash spanning portrait mobile and ultrawide desktop */}
      <rect x={-1400} y={-1600} width={3600} height={4200} fill="url(#meadow-sky-grad)" />

      {/* Nocturnal starlight field (smoothly fades in during Dark mode) */}
      <g className="meadow-stars">
        {meadow.stars.map((star) => (
          <circle
            key={star.id}
            className="meadow-star-dot"
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill="var(--accent-hover)"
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
              <stop offset="32%" stopColor="var(--accent-hover)" stopOpacity={0.28} />
              <stop offset="72%" stopColor="var(--accent-hover)" stopOpacity={0.07} />
              <stop offset="100%" stopColor="var(--accent-hover)" stopOpacity={0} />
            </radialGradient>
          </defs>
          <circle cx={0} cy={0} r={145} fill="url(#meadow-moon-halo)" />
          <circle cx={0} cy={0} r={28} fill="var(--bg-secondary)" fillOpacity={0.96} />
          {/* Delicate lunar craters */}
          <circle cx={-8} cy={-6} r={5} fill="var(--border-subtle)" fillOpacity={0.55} />
          <circle cx={9} cy={7} r={6.5} fill="var(--border-subtle)" fillOpacity={0.45} />
          <circle cx={6} cy={-11} r={3.2} fill="var(--border-subtle)" fillOpacity={0.4} />
        </g>

        {/* SUN (bottom of wheel -> rises from left hills into upper-left sky on Day, sets right on Night) */}
        <g
          data-theme="light"
          transform={`translate(${ORBIT_PIVOT_X}, ${ORBIT_PIVOT_Y + ORBIT_RADIUS})`}
        >
          <defs>
            <radialGradient id="meadow-sun-halo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--bg-secondary)" stopOpacity={0.95} />
              <stop offset="28%" stopColor="var(--accent-hover)" stopOpacity={0.45} />
              <stop offset="65%" stopColor="var(--status-warning)" stopOpacity={0.14} />
              <stop offset="100%" stopColor="var(--accent-hover)" stopOpacity={0} />
            </radialGradient>
            <radialGradient id="meadow-sun-core" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="var(--bg-secondary)" stopOpacity={1} />
              <stop offset="72%" stopColor="var(--accent-hover)" stopOpacity={0.85} />
              <stop offset="100%" stopColor="var(--status-warning)" stopOpacity={0.9} />
            </radialGradient>
          </defs>
          <circle cx={0} cy={0} r={175} fill="url(#meadow-sun-halo)" />
          {/* Soft radiant sunbeams */}
          {SUN_RAY_ANGLES.map((angle) => (
            <line
              key={angle}
              x1={0}
              y1={-40}
              x2={0}
              y2={-56}
              transform={`rotate(${angle})`}
              stroke="var(--bg-secondary)"
              strokeWidth={3}
              strokeLinecap="round"
              strokeOpacity={0.65}
            />
          ))}
          <circle cx={0} cy={0} r={31} fill="url(#meadow-sun-core)" />
        </g>
      </g>

      {/* FAR MEADOW LAYER (subtle depth parallax) */}
      <g ref={(el) => registerMeadowLayer('far', el)}>
        <path d={meadow.farHillPathD} fill="url(#meadow-hill-far)" />
        {farBlooms.map((bloom) => (
          <MeadowLilyBlossom key={bloom.id} bloom={bloom} />
        ))}
      </g>

      {/* MID MEADOW LAYER */}
      <g ref={(el) => registerMeadowLayer('mid', el)}>
        <path d={meadow.midHillPathD} fill="url(#meadow-hill-mid)" />
        {midBlooms.map((bloom) => (
          <MeadowLilyBlossom key={bloom.id} bloom={bloom} />
        ))}
      </g>

      {/* NEAR MEADOW LAYER */}
      <g ref={(el) => registerMeadowLayer('near', el)}>
        <path d={meadow.nearHillPathD} fill="url(#meadow-hill-near)" />
        {nearBlooms.map((bloom) => (
          <MeadowLilyBlossom key={bloom.id} bloom={bloom} />
        ))}
      </g>

      {/* Soft atmospheric veil behind the floating bouquet for effortless visual hierarchy */}
      <ellipse cx={400} cy={410} rx={360} ry={320} fill="url(#meadow-hero-mist)" />
    </g>
  );
}
