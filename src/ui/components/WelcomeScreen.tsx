import { useCallback, useRef, useState } from 'react';
import gsap from 'gsap';
import { useResponsiveViewBox } from '../../application/useResponsiveViewBox';
import type { ThemeMode, WelcomeCopy } from '../../domain/types';
import { MeadowBackdrop } from './MeadowBackdrop';

export interface WelcomeScreenProps {
  readonly copy: WelcomeCopy;
  readonly theme: ThemeMode;
  readonly onToggleTheme: () => void;
  readonly onEnter: () => void;
}

function ForegroundGardenLily({
  x,
  y,
  scale,
  rotateDeg,
  petalToken,
}: {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly rotateDeg: number;
  readonly petalToken: string;
}) {
  return (
    <g
      data-theme="light"
      transform={`translate(${x}, ${y}) rotate(${rotateDeg}) scale(${scale})`}
    >
      {[0, 60, 120, 180, 240, 300].map((angle, idx) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path
            d="M 0 0 C -9 -6, -13 -20, -7 -32 C -4 -37, -1 -40, 0 -40 C 1 -40, 4 -37, 7 -32 C 13 -20, 9 -6, 0 0 Z"
            fill={petalToken}
            fillOpacity={idx % 2 === 0 ? 0.96 : 0.78}
            stroke="var(--bg-secondary)"
            strokeWidth={1.1}
            strokeOpacity={0.6}
          />
        </g>
      ))}
      <circle cx={0} cy={0} r={8} fill="var(--accent-hover)" />
      <circle cx={0} cy={0} r={3.6} fill="var(--bg-secondary)" />
    </g>
  );
}

export function WelcomeScreen({
  copy,
  theme,
  onToggleTheme,
  onEnter,
}: WelcomeScreenProps) {
  const { viewBox, isPortrait } = useResponsiveViewBox();
  const [isEntering, setIsEntering] = useState(false);

  const heroContentRef = useRef<HTMLDivElement | null>(null);
  const skySvgRef = useRef<SVGSVGElement | null>(null);
  const transitionVeilRef = useRef<HTMLDivElement | null>(null);
  const leftFoliageRef = useRef<SVGGElement | null>(null);
  const rightFoliageRef = useRef<SVGGElement | null>(null);
  const meadowLayersRef = useRef<Record<'far' | 'mid' | 'near', SVGGElement | null>>({
    far: null,
    mid: null,
    near: null,
  });

  const registerMeadowLayer = useCallback(
    (layer: 'far' | 'mid' | 'near', el: SVGGElement | null) => {
      meadowLayersRef.current[layer] = el;
    },
    [],
  );

  const handleEnterClick = useCallback(() => {
    if (isEntering) return;
    setIsEntering(true);

    const tl = gsap.timeline({
      onComplete: () => {
        onEnter();
      },
    });

    // 1. Float title and CTA upward and dissolve cleanly
    if (heroContentRef.current) {
      tl.to(
        heroContentRef.current,
        {
          opacity: 0,
          y: -34,
          scale: 0.95,
          duration: 0.42,
          ease: 'power2.in',
        },
        0,
      );
    }

    // 2. Multi-plane camera push-in through the garden:
    //    Foreground lily foliage curtains part outward left & right while zooming past camera
    if (leftFoliageRef.current) {
      tl.to(
        leftFoliageRef.current,
        {
          x: -260,
          y: 70,
          scale: 1.72,
          opacity: 0,
          svgOrigin: '80 680',
          duration: 0.92,
          ease: 'power2.inOut',
        },
        0.04,
      );
    }

    if (rightFoliageRef.current) {
      tl.to(
        rightFoliageRef.current,
        {
          x: 260,
          y: 70,
          scale: 1.72,
          opacity: 0,
          svgOrigin: '720 680',
          duration: 0.92,
          ease: 'power2.inOut',
        },
        0.04,
      );
    }

    //    Rolling meadow hills glide forward at staggered parallax depths
    if (meadowLayersRef.current.near) {
      tl.to(
        meadowLayersRef.current.near,
        {
          y: 110,
          scale: 1.38,
          svgOrigin: '400 720',
          duration: 0.95,
          ease: 'power2.inOut',
        },
        0.05,
      );
    }

    if (meadowLayersRef.current.mid) {
      tl.to(
        meadowLayersRef.current.mid,
        {
          y: 52,
          scale: 1.2,
          svgOrigin: '400 660',
          duration: 0.95,
          ease: 'power2.inOut',
        },
        0.05,
      );
    }

    if (meadowLayersRef.current.far) {
      tl.to(
        meadowLayersRef.current.far,
        {
          y: 18,
          scale: 1.09,
          svgOrigin: '400 580',
          duration: 0.95,
          ease: 'power2.inOut',
        },
        0.05,
      );
    }

    if (skySvgRef.current) {
      tl.to(
        skySvgRef.current,
        {
          scale: 1.07,
          duration: 0.95,
          ease: 'power2.inOut',
        },
        0.05,
      );
    }

    // 3. Soft sunlit / moonlit atmospheric mist swell for a seamless handoff into the clearing
    if (transitionVeilRef.current) {
      tl.fromTo(
        transitionVeilRef.current,
        { opacity: 0 },
        {
          opacity: 0.85,
          duration: 0.44,
          ease: 'power2.in',
        },
        0.54,
      );
    }
  }, [isEntering, onEnter]);

  const isDark = theme === 'dark';

  return (
    <section
      className="bouquet-stage relative flex items-center justify-center px-6"
      aria-label="Pantalla de bienvenida"
    >
      {/* Full-viewport atmospheric sky, rolling meadow & framing garden entrance foliage */}
      <svg
        ref={skySvgRef}
        className="pointer-events-none fixed inset-0 h-full w-full"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        <MeadowBackdrop theme={theme} registerMeadowLayer={registerMeadowLayer} />

        {/* Left foreground garden entrance foliage (parts left as you enter) */}
        <g transform={isPortrait ? 'translate(135, 35)' : undefined}>
          <g ref={leftFoliageRef}>
            <path
              d="M -140 880 C -40 700, 40 590, 125 495 C 95 625, 30 745, -45 880 Z"
              fill="var(--meadow-stem)"
              fillOpacity={0.72}
            />
            <path
              d="M -90 890 C -10 760, 75 680, 175 620 C 110 725, 45 805, -10 890 Z"
              fill="var(--status-success)"
              fillOpacity={0.78}
            />
            <path
              d="M -180 860 C -95 660, -10 535, 72 440"
              fill="none"
              stroke="var(--meadow-stem)"
              strokeWidth={6}
              strokeLinecap="round"
              strokeOpacity={0.75}
            />
            <ForegroundGardenLily
              x={76}
              y={442}
              scale={1.12}
              rotateDeg={22}
              petalToken="var(--bg-secondary)"
            />
            <ForegroundGardenLily
              x={152}
              y={614}
              scale={0.86}
              rotateDeg={36}
              petalToken="var(--accent-hover)"
            />
          </g>
        </g>

        {/* Right foreground garden entrance foliage (parts right as you enter) */}
        <g transform={isPortrait ? 'translate(-135, 35)' : undefined}>
          <g ref={rightFoliageRef}>
            <path
              d="M 940 880 C 840 700, 760 590, 675 495 C 705 625, 770 745, 845 880 Z"
              fill="var(--meadow-stem)"
              fillOpacity={0.72}
            />
            <path
              d="M 890 890 C 810 760, 725 680, 625 620 C 690 725, 755 805, 810 890 Z"
              fill="var(--status-success)"
              fillOpacity={0.78}
            />
            <path
              d="M 980 860 C 895 660, 810 535, 728 440"
              fill="none"
              stroke="var(--meadow-stem)"
              strokeWidth={6}
              strokeLinecap="round"
              strokeOpacity={0.75}
            />
            <ForegroundGardenLily
              x={724}
              y={442}
              scale={1.12}
              rotateDeg={-22}
              petalToken="var(--status-error)"
            />
            <ForegroundGardenLily
              x={648}
              y={614}
              scale={0.86}
              rotateDeg={-36}
              petalToken="var(--status-warning)"
            />
          </g>
        </g>
      </svg>

      {/* Discrete Day / Night atmosphere switcher in top-right corner */}
      <div className="fixed top-5 right-5 z-20 sm:top-6 sm:right-6">
        <button
          type="button"
          onClick={onToggleTheme}
          disabled={isEntering}
          className="glass-pill flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-semibold tracking-wide"
          aria-label={isDark ? 'Cambiar a modo Día' : 'Cambiar a modo Noche'}
          aria-pressed={isDark}
        >
          {isDark ? (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
          ) : (
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          )}
          <span>{isDark ? 'Día' : 'Noche'}</span>
        </button>
      </div>

      {/* Card-free large display title & Enter button overlaid directly over the sky & garden */}
      <div
        ref={heroContentRef}
        className="welcome-hero-enter relative z-10 -mt-12 flex flex-col items-center text-center sm:-mt-16"
      >
        <h1 className="welcome-display-title max-w-4xl text-5xl font-bold leading-[1.06] tracking-tight sm:text-7xl md:text-8xl">
          {copy.title}
        </h1>

        <button
          type="button"
          onClick={handleEnterClick}
          disabled={isEntering}
          className="welcome-cta mt-8 inline-flex h-13 cursor-pointer items-center justify-center gap-3 rounded-full px-10 text-base font-semibold tracking-wide sm:mt-10 sm:h-14 sm:px-12 sm:text-lg"
        >
          <span>{copy.buttonLabel}</span>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </button>
      </div>

      {/* Soft atmospheric light veil during the final moment of stepping into the garden */}
      <div
        ref={transitionVeilRef}
        className="pointer-events-none fixed inset-0 z-30 opacity-0"
        style={{ backgroundColor: 'var(--sky-horizon)' }}
        aria-hidden="true"
      />
    </section>
  );
}
