import gsap from 'gsap';

export interface BouquetAnimationHandle {
  replay(): void;
  pulseFlower(flowerId: string): void;
  destroy(): void;
}

/**
 * Infrastructure adapter encapsulating GSAP intro choreography and elastic micro-interactions.
 * Keeps GSAP completely isolated from pure domain math and presentation markup.
 */
export function createBouquetAnimationController(
  svgRoot: SVGSVGElement,
  flowerIds: readonly string[],
): BouquetAnimationHandle {
  let introTimeline: gsap.core.Timeline | null = null;
  let floatTween: gsap.core.Tween | null = null;
  let shadowTween: gsap.core.Tween | null = null;
  const activePulses = new Map<string, gsap.core.Timeline>();

  const resetSvgElements = (elements: readonly SVGElement[]) => {
    elements.forEach((el) => {
      el.removeAttribute('transform');
      el.removeAttribute('data-svg-origin');
    });
    if (elements.length > 0) {
      gsap.set(elements, { clearProps: 'transform,opacity' });
    }
  };

  const collectAnimatedElements = (): SVGElement[] => {
    const selectors = [
      '[data-anim="meadow-backdrop"]',
      '[data-anim="terrarium-float"]',
      '[data-anim="terrarium-shadow"]',
      '[data-anim="terrarium-halo"]',
      '[data-anim="terrarium-body"]',
      '[data-anim="leaf-inner"]',
      '[data-anim="dedication-beacon"]',
      ...flowerIds.map((id) => `[data-anim="petal-${id}"]`),
      ...flowerIds.map((id) => `[data-anim="core-${id}"]`),
    ];
    return Array.from(svgRoot.querySelectorAll<SVGElement>(selectors.join(',')));
  };

  const buildAndPlayIntro = () => {
    introTimeline?.kill();
    floatTween?.kill();
    shadowTween?.kill();

    // Always strip previous GSAP transforms & svgOrigin caches before building tweens
    // so React StrictMode double-mounts, HMR, and Replay never compound offsets.
    resetSvgElements(collectAnimatedElements());

    const meadowBackdrop = svgRoot.querySelector<SVGGElement>('[data-anim="meadow-backdrop"]');
    const terrariumBodies = Array.from(
      svgRoot.querySelectorAll<SVGGElement>('[data-anim="terrarium-body"]'),
    );
    const terrariumFloat = svgRoot.querySelector<SVGGElement>('[data-anim="terrarium-float"]');
    const terrariumShadow = svgRoot.querySelector<SVGGElement>('[data-anim="terrarium-shadow"]');
    const terrariumHalo = svgRoot.querySelector<SVGPathElement>('[data-anim="terrarium-halo"]');
    const stems = Array.from(svgRoot.querySelectorAll<SVGPathElement>('[data-anim="stem"]'));
    const leaves = Array.from(svgRoot.querySelectorAll<SVGGElement>('[data-anim="leaf-inner"]'));
    const beacons = Array.from(
      svgRoot.querySelectorAll<SVGGElement>('[data-anim="dedication-beacon"]'),
    );

    // Prepare exact stroke lengths for progressive stem drawing
    stems.forEach((stem) => {
      const length = stem.getTotalLength();
      const safeLength = Number.isFinite(length) && length > 0 ? length : 420;
      stem.style.strokeDasharray = `${safeLength}`;
      stem.style.strokeDashoffset = `${safeLength}`;
    });

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
    });

    if (meadowBackdrop) {
      tl.fromTo(
        meadowBackdrop,
        { opacity: 0 },
        { opacity: 1, duration: 0.85, ease: 'power2.out' },
        0,
      );
    }

    if (terrariumShadow) {
      tl.fromTo(
        terrariumShadow,
        { opacity: 0, scale: 0.45, svgOrigin: '406 694' },
        { opacity: 1, scale: 1, duration: 0.72, ease: 'power3.out' },
        0.04,
      );
    }

    // Pure scale-from-center around the planter's exact soil pivot (no Y drift vs stems)
    if (terrariumBodies.length > 0) {
      tl.fromTo(
        terrariumBodies,
        { opacity: 0, scale: 0.35, svgOrigin: '400 548' },
        { opacity: 1, scale: 1, duration: 0.85, ease: 'back.out(1.75)' },
        0.06,
      );
    }

    // Gentle unified lift on the entire planter + planted bouquet group
    if (terrariumFloat) {
      tl.fromTo(
        terrariumFloat,
        { y: 26 },
        { y: 0, duration: 0.85, ease: 'back.out(1.4)' },
        0.06,
      );
    }

    if (terrariumHalo) {
      tl.fromTo(
        terrariumHalo,
        { opacity: 0, scale: 0.5, svgOrigin: '400 642' },
        { opacity: 0.65, scale: 1, duration: 0.7, ease: 'back.out(1.5)' },
        0.34,
      );
    }

    // Progressive curved stem growth via strokeDashoffset
    if (stems.length > 0) {
      tl.to(
        stems,
        {
          strokeDashoffset: 0,
          duration: 0.78,
          stagger: 0.085,
          ease: 'power2.out',
          onComplete: () => {
            // Clear dasharray after intro so dynamic Bézier bends never clip the stem tip
            stems.forEach((stem) => {
              stem.style.strokeDasharray = 'none';
              stem.style.strokeDashoffset = '0';
            });
          },
        },
        0.46,
      );
    }

    // Faceted leaves unfold along stems from exact stem attachment point (50% 100%)
    if (leaves.length > 0) {
      tl.fromTo(
        leaves,
        { scale: 0, opacity: 0, transformOrigin: '50% 100%' },
        {
          scale: 1,
          opacity: 1,
          duration: 0.52,
          stagger: 0.05,
          ease: 'back.out(2.1)',
        },
        0.74,
      );
    }

    // Petal-by-petal bloom cascade for each flower from exact petal base (50% 100%)
    flowerIds.forEach((flowerId, flowerIndex) => {
      const petals = Array.from(
        svgRoot.querySelectorAll<SVGGElement>(`[data-anim="petal-${flowerId}"]`),
      );
      const core = svgRoot.querySelector<SVGGElement>(`[data-anim="core-${flowerId}"]`);
      const startTime = 0.96 + flowerIndex * 0.11;

      if (petals.length > 0) {
        tl.fromTo(
          petals,
          { scale: 0, opacity: 0, transformOrigin: '50% 100%' },
          {
            scale: 1,
            opacity: 1,
            duration: 0.56,
            stagger: 0.024,
            ease: 'back.out(1.85)',
          },
          startTime,
        );
      }

      if (core) {
        tl.fromTo(
          core,
          { scale: 0, opacity: 0, transformOrigin: '50% 50%' },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            ease: 'back.out(2.2)',
          },
          startTime + 0.16,
        );
      }
    });

    if (beacons.length > 0) {
      tl.fromTo(
        beacons,
        { opacity: 0 },
        { opacity: 1, duration: 0.65, stagger: 0.12, ease: 'power2.out' },
        1.75,
      );
    }

    introTimeline = tl;

    // Gentle perpetual levitation of the suspended isometric terrarium + bouquet
    if (terrariumFloat) {
      floatTween = gsap.to(terrariumFloat, {
        y: -5.5,
        duration: 3.2,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 1.0,
      });
    }

    if (terrariumShadow) {
      shadowTween = gsap.to(terrariumShadow, {
        scale: 0.94,
        opacity: 0.72,
        duration: 3.2,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        delay: 1.0,
        svgOrigin: '406 694',
      });
    }
  };

  const pulseFlower = (flowerId: string) => {
    const existing = activePulses.get(flowerId);
    existing?.kill();

    const bloomWrapper = svgRoot.querySelector<SVGGElement>(`[data-anim="pulse-${flowerId}"]`);
    const ripple = svgRoot.querySelector<SVGCircleElement>(`[data-anim="ripple-${flowerId}"]`);

    if (bloomWrapper) {
      bloomWrapper.removeAttribute('transform');
      bloomWrapper.removeAttribute('data-svg-origin');
      gsap.set(bloomWrapper, { clearProps: 'transform' });
    }
    if (ripple) {
      ripple.removeAttribute('transform');
      ripple.removeAttribute('data-svg-origin');
      gsap.set(ripple, { clearProps: 'transform' });
    }

    const pulseTl = gsap.timeline();

    if (bloomWrapper) {
      pulseTl.fromTo(
        bloomWrapper,
        { scale: 1, transformOrigin: '50% 50%' },
        {
          scale: 1.15,
          duration: 0.16,
          ease: 'power2.out',
        },
        0,
      );
      pulseTl.to(
        bloomWrapper,
        {
          scale: 1,
          duration: 0.62,
          ease: 'elastic.out(1.1, 0.5)',
          onComplete: () => {
            bloomWrapper.removeAttribute('transform');
            gsap.set(bloomWrapper, { clearProps: 'transform' });
          },
        },
        0.16,
      );
    }

    if (ripple) {
      pulseTl.fromTo(
        ripple,
        { scale: 0.55, opacity: 0.92, transformOrigin: '50% 50%' },
        {
          scale: 2.15,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
        },
        0,
      );
    }

    activePulses.set(flowerId, pulseTl);
  };

  buildAndPlayIntro();

  return {
    replay() {
      buildAndPlayIntro();
    },
    pulseFlower,
    destroy() {
      introTimeline?.kill();
      floatTween?.kill();
      shadowTween?.kill();
      activePulses.forEach((tl) => tl.kill());
      activePulses.clear();
      resetSvgElements(collectAnimatedElements());
    },
  };
}
