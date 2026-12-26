import type { BouquetConfig } from '../domain/types';

/**
 * Configuración centralizada del ramo de lirios interactivo.
 * Edita aquí el título, las dedicatorias, los colores (usando tokens semánticos)
 * y la composición de lirios sin tocar la lógica gráfica ni de física.
 */
export const BOUQUET_CONFIG: BouquetConfig = {
  defaultTheme: 'light',

  welcome: {
    eyebrow: '',
    title: 'Tu Jardín de Lirios',
    message: '',
    buttonLabel: 'Entra',
    footnote: '',
  },

  header: {
    eyebrow: 'JARDÍN DE LIRIOS INTERACTIVO',
    title: 'Un Ramo de Lirios Para Ti',
    subtitle: 'Suaves, luminosos y en movimiento sobre un campo en flor',
    interactionHint: 'Desliza la brisa sobre los lirios · Toca los 3 lirios brillantes',
  },

  palettes: {
    crimsonLily: {
      name: 'Lirio Carmesí',
      petalLight: 'var(--status-error)',
      petalShade: 'var(--status-warning)',
      petalRim: 'var(--bg-secondary)',
      coreOuter: 'var(--accent-hover)',
      coreInner: 'var(--bg-secondary)',
      glowToken: 'var(--status-error)',
    },
    goldenLily: {
      name: 'Lirio Dorado',
      petalLight: 'var(--accent-hover)',
      petalShade: 'var(--status-warning)',
      petalRim: 'var(--bg-secondary)',
      coreOuter: 'var(--status-warning)',
      coreInner: 'var(--bg-secondary)',
      glowToken: 'var(--accent-hover)',
    },
    amberLily: {
      name: 'Lirio Ámbar',
      petalLight: 'var(--status-warning)',
      petalShade: 'var(--status-error)',
      petalRim: 'var(--bg-secondary)',
      coreOuter: 'var(--accent-hover)',
      coreInner: 'var(--bg-secondary)',
      glowToken: 'var(--status-warning)',
    },
    pearlLily: {
      name: 'Lirio Perla',
      petalLight: 'var(--bg-secondary)',
      petalShade: 'var(--bg-elevated)',
      petalRim: 'var(--bg-secondary)',
      coreOuter: 'var(--accent-hover)',
      coreInner: 'var(--status-warning)',
      glowToken: 'var(--accent-hover)',
    },
    emeraldLily: {
      name: 'Lirio de Rocío',
      petalLight: 'var(--bg-secondary)',
      petalShade: 'var(--bg-elevated)',
      petalRim: 'var(--bg-secondary)',
      coreOuter: 'var(--accent-hover)',
      coreInner: 'var(--bg-secondary)',
      glowToken: 'var(--accent-hover)',
    },
  },

  flowers: [
    // Back-left pearl lily
    {
      id: 'lily-back-left',
      label: 'Lirio de Alba',
      variety: 'trumpet-lily',
      baseX: 374,
      baseY: 540,
      headX: 256,
      headY: 262,
      controlOffsetX: -70,
      controlOffsetY: -62,
      radius: 44,
      rotationDeg: -16,
      depthLayer: 1,
      stemThickness: 4.4,
      paletteKey: 'pearlLily',
      idlePhase: 0.4,
      leaves: [
        { id: 'leaf-bl-1', t: 0.46, side: -1, length: 48, width: 13, angleOffsetDeg: -22 },
      ],
    },
    // Back-right pearl/astral lily
    {
      id: 'lily-back-right',
      label: 'Lirio de Rocío',
      variety: 'meadow-lily',
      baseX: 426,
      baseY: 540,
      headX: 544,
      headY: 256,
      controlOffsetX: 72,
      controlOffsetY: -62,
      radius: 45,
      rotationDeg: 14,
      depthLayer: 1,
      stemThickness: 4.4,
      paletteKey: 'emeraldLily',
      idlePhase: 1.7,
      leaves: [
        { id: 'leaf-br-1', t: 0.48, side: 1, length: 50, width: 13, angleOffsetDeg: 24 },
      ],
    },
    // Far-left low lily
    {
      id: 'lily-mid-left',
      label: 'Lirio de Brisa',
      variety: 'calla-lily',
      baseX: 364,
      baseY: 546,
      headX: 214,
      headY: 370,
      controlOffsetX: -76,
      controlOffsetY: -36,
      radius: 40,
      rotationDeg: -24,
      depthLayer: 2,
      stemThickness: 4.2,
      paletteKey: 'amberLily',
      idlePhase: 2.9,
      leaves: [
        { id: 'leaf-ml-1', t: 0.42, side: -1, length: 44, width: 12, angleOffsetDeg: -18 },
      ],
    },
    // Far-right low lily
    {
      id: 'lily-mid-right',
      label: 'Lirio del Valle',
      variety: 'trumpet-lily',
      baseX: 436,
      baseY: 546,
      headX: 584,
      headY: 372,
      controlOffsetX: 76,
      controlOffsetY: -34,
      radius: 41,
      rotationDeg: 22,
      depthLayer: 2,
      stemThickness: 4.2,
      paletteKey: 'pearlLily',
      idlePhase: 4.1,
      leaves: [
        { id: 'leaf-mr-1', t: 0.44, side: 1, length: 44, width: 12, angleOffsetDeg: 20 },
      ],
    },

    // HERO LILY 1 (Left-center with dedication)
    {
      id: 'lily-hero-left',
      label: 'Lirio Dorado de la Calma',
      variety: 'stargazer-lily',
      baseX: 382,
      baseY: 548,
      headX: 302,
      headY: 312,
      controlOffsetX: -48,
      controlOffsetY: -64,
      radius: 54,
      rotationDeg: -10,
      depthLayer: 3,
      stemThickness: 5.2,
      paletteKey: 'goldenLily',
      idlePhase: 0.9,
      leaves: [
        { id: 'leaf-hl-1', t: 0.38, side: -1, length: 54, width: 15, angleOffsetDeg: -26 },
        { id: 'leaf-hl-2', t: 0.64, side: 1, length: 40, width: 11, angleOffsetDeg: 22 },
      ],
      dedication: {
        title: 'Nuestra primera tarde juntos',
        date: '14 Feb 2025',
        story:
          'Aún recuerdo la luz de esa tarde y cómo el tiempo pasó sin que nos diéramos cuenta. Entre risas suaves y miradas cómplices, entendí que los momentos más simples contigo se vuelven inolvidables.',
        photoSrc: '/recuerdos/recuerdo-1.jpg',
        photoAlt: 'Foto del recuerdo: Nuestra primera tarde juntos',
        photoCaption: 'Recuerdo I',
      },
    },

    // HERO LILY 2 (Right-center with dedication)
    {
      id: 'lily-hero-right',
      label: 'Lirio Ámbar del Refugio',
      variety: 'stargazer-lily',
      baseX: 418,
      baseY: 548,
      headX: 502,
      headY: 314,
      controlOffsetX: 48,
      controlOffsetY: -62,
      radius: 53,
      rotationDeg: 11,
      depthLayer: 3,
      stemThickness: 5.2,
      paletteKey: 'amberLily',
      idlePhase: 2.3,
      leaves: [
        { id: 'leaf-hr-1', t: 0.4, side: 1, length: 54, width: 15, angleOffsetDeg: 28 },
        { id: 'leaf-hr-2', t: 0.65, side: -1, length: 38, width: 11, angleOffsetDeg: -20 },
      ],
      dedication: {
        title: 'Bajo el cielo de esa noche',
        date: '22 May 2025',
        story:
          'Cuando cayó la noche y todo quedó en calma, bastó una conversación tuya para iluminarlo todo. Guardo este instante como uno de esos refugios a los que siempre quiero volver.',
        photoSrc: '/recuerdos/recuerdo-2.jpg',
        photoAlt: 'Foto del recuerdo: Bajo el cielo de esa noche',
        photoCaption: 'Recuerdo II',
      },
    },

    // HERO LILY 3 (Center crown with dedication)
    {
      id: 'lily-hero-center',
      label: 'Lirio Imperial Central',
      variety: 'imperial-lily',
      baseX: 400,
      baseY: 552,
      headX: 400,
      headY: 216,
      controlOffsetX: 8,
      controlOffsetY: -84,
      radius: 64,
      rotationDeg: 0,
      depthLayer: 4,
      stemThickness: 5.8,
      paletteKey: 'crimsonLily',
      idlePhase: 0.0,
      leaves: [
        { id: 'leaf-hc-1', t: 0.34, side: -1, length: 58, width: 15, angleOffsetDeg: -28 },
        { id: 'leaf-hc-2', t: 0.56, side: 1, length: 54, width: 14, angleOffsetDeg: 28 },
      ],
      dedication: {
        title: 'El día que todo floreció',
        date: '19 Ago 2025',
        story:
          'Hay recuerdos que se quedan para siempre como un ramo que nunca se marchita. Este es uno de esos días que llevo guardado con todo mi cariño para revivirlo cada vez que vuelvas aquí.',
        photoSrc: '/recuerdos/5005839651587165531.jpg',
        photoAlt: 'Foto del recuerdo: El día que todo floreció',
        photoCaption: 'Recuerdo III',
      },
    },
  ],

  physics: {
    stiffness: 105,
    damping: 6.8,
    pointerRadius: 340,
    windStrength: 5.8,
    repulsionStrength: 88,
    maxDeflection: 125,
    bloomRadius: 165,
    idleAmplitude: 5.2,
    idleFrequency: 1.15,
  },

  particles: {
    count: 28,
    parallaxStrength: 24,
    minRadius: 2.0,
    maxRadius: 4.5,
  },
};
