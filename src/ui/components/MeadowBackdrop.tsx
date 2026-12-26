import { useMemo } from 'react';
import {
  generateMeadowGeometry,
  type MeadowBloomSilhouette,
} from '../../domain/meadow';

export interface MeadowBackdropProps {
  readonly registerMeadowLayer: (
    layer: 'far' | 'mid' | 'near',
    el: SVGGElement | null,
  ) => void;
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
        {/* Left arching rounded petal */}
        <path
          d="M 0 2 C -7 -1, -13 -8, -11 -13 C -9 -16, -4 -12, 0 -4 Z"
          fill={bloom.blossomToken}
          fillOpacity={0.85}
        />
        {/* Right arching rounded petal */}
        <path
          d="M 0 2 C 7 -1, 13 -8, 11 -13 C 9 -16, 4 -12, 0 -4 Z"
          fill={bloom.blossomToken}
          fillOpacity={0.85}
        />
        {/* Central upright soft rounded petal */}
        <path
          d="M 0 2 C -5 -4, -5 -13, 0 -17 C 5 -13, 5 -4, 0 2 Z"
          fill={bloom.blossomToken}
        />
        {/* Soft luminous center dot */}
        <circle cx={0} cy={-5} r={2.2} fill="var(--bg-secondary)" fillOpacity={0.8} />
      </g>
    </g>
  );
}

export function MeadowBackdrop({ registerMeadowLayer }: MeadowBackdropProps) {
  const meadow = useMemo(() => generateMeadowGeometry(), []);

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

      {/* Soft sun / moon celestial light orb (scoped to light tokens so it is always radiant) */}
      <g data-theme="light">
        <defs>
          <radialGradient id="meadow-celestial-orb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--bg-secondary)" stopOpacity={0.82} />
            <stop offset="30%" stopColor="var(--accent-hover)" stopOpacity={0.32} />
            <stop offset="70%" stopColor="var(--accent-hover)" stopOpacity={0.08} />
            <stop offset="100%" stopColor="var(--accent-hover)" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle
          cx={565}
          cy={124}
          r={170}
          fill="url(#meadow-celestial-orb)"
          className="theme-atmosphere-glow"
        />
        <circle cx={565} cy={124} r={22} fill="var(--bg-secondary)" fillOpacity={0.85} />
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
