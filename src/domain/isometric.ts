import type {
  IsoPoint3D,
  LeafConfig,
  LilyHeadGeometry,
  LilyPetalGeometry,
  LilyStamenGeometry,
  LilyVariety,
  Vec2,
} from './types';

const ISO_COS = Math.cos(Math.PI / 6);
const ISO_SIN = Math.sin(Math.PI / 6);
const RAD_TO_DEG = 180 / Math.PI;

export function projectIso(
  point: IsoPoint3D,
  originX: number,
  originY: number,
  scale = 1,
): Vec2 {
  return {
    x: originX + (point.x - point.y) * ISO_COS * scale,
    y: originY + (point.x + point.y) * ISO_SIN * scale - point.z * scale,
  };
}

/**
 * Converts a closed polygon into a smooth SVG path with rounded quadratic corners.
 */
export function buildRoundedPolygonPath(points: readonly Vec2[], cornerRadius: number): string {
  const count = points.length;
  if (count < 3) return '';

  const segments: string[] = [];

  for (let i = 0; i < count; i += 1) {
    const prev = points[(i - 1 + count) % count];
    const curr = points[i];
    const next = points[(i + 1) % count];

    const vPrevX = prev.x - curr.x;
    const vPrevY = prev.y - curr.y;
    const lenPrev = Math.hypot(vPrevX, vPrevY) || 1;

    const vNextX = next.x - curr.x;
    const vNextY = next.y - curr.y;
    const lenNext = Math.hypot(vNextX, vNextY) || 1;

    const clampedR = Math.min(cornerRadius, lenPrev * 0.36, lenNext * 0.36);

    const startX = curr.x + (vPrevX / lenPrev) * clampedR;
    const startY = curr.y + (vPrevY / lenPrev) * clampedR;
    const endX = curr.x + (vNextX / lenNext) * clampedR;
    const endY = curr.y + (vNextY / lenNext) * clampedR;

    if (i === 0) {
      segments.push(`M ${startX.toFixed(1)} ${startY.toFixed(1)}`);
    } else {
      segments.push(`L ${startX.toFixed(1)} ${startY.toFixed(1)}`);
    }
    segments.push(`Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`);
  }

  segments.push('Z');
  return segments.join(' ');
}

function createRegularPolygonRing(
  sides: number,
  radius: number,
  z: number,
  rotationOffsetRad: number,
  originX: number,
  originY: number,
): Vec2[] {
  const vertices: Vec2[] = [];
  for (let i = 0; i < sides; i += 1) {
    const angle = rotationOffsetRad + (i * Math.PI * 2) / sides;
    vertices.push(
      projectIso(
        {
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
          z,
        },
        originX,
        originY,
      ),
    );
  }
  return vertices;
}

export interface TerrariumFacet {
  readonly id: string;
  readonly pathD: string;
  readonly shade: 'light' | 'midLight' | 'midDark' | 'dark' | 'rim' | 'soil' | 'accent';
}

export interface TerrariumPebble {
  readonly id: string;
  readonly cx: number;
  readonly cy: number;
  readonly rx: number;
  readonly ry: number;
  readonly shade: 'light' | 'midDark' | 'accent';
}

export interface TerrariumGeometry {
  readonly castShadowPathD: string;
  readonly castShadowInnerPathD: string;
  readonly haloRingPathD: string;
  readonly lowerShellPathD: string;
  readonly lowerFacets: readonly TerrariumFacet[];
  readonly collarFacets: readonly TerrariumFacet[];
  readonly topRimOuterPathD: string;
  readonly topRimInnerPathD: string;
  readonly soilBasinPathD: string;
  readonly soilPebbles: readonly TerrariumPebble[];
  readonly accentBeltPathD: string;
}

/**
 * Generates a soft, rounded-edge isometric ceramic planter suspended in space.
 * Uses smooth rounded corners and soft curved highlights while preserving crisp isometric depth.
 */
export function generateTerrariumGeometry(originX = 400, originY = 538): TerrariumGeometry {
  const sides = 6;
  const rot = Math.PI / 4 + Math.PI / 6;

  const topOuter = createRegularPolygonRing(sides, 90, 20, rot, originX, originY);
  const topInner = createRegularPolygonRing(sides, 76, 18, rot, originX, originY);
  const soilRing = createRegularPolygonRing(sides, 72, 7, rot, originX, originY);
  const collarBottom = createRegularPolygonRing(sides, 96, -5, rot, originX, originY);
  const bodyBottom = createRegularPolygonRing(sides, 58, -80, rot, originX, originY);
  const haloRing = createRegularPolygonRing(sides, 72, -104, rot, originX, originY);

  const shadowOuter = createRegularPolygonRing(sides, 88, -156, rot, originX + 6, originY);
  const shadowInner = createRegularPolygonRing(sides, 52, -156, rot, originX + 3, originY);

  const frontEdgeSpecs: readonly {
    from: number;
    to: number;
    collarShade: 'light' | 'midLight' | 'midDark';
    bodyShade: 'midLight' | 'midDark' | 'dark';
  }[] = [
    { from: 1, to: 0, collarShade: 'light', bodyShade: 'midLight' },
    { from: 0, to: 5, collarShade: 'midLight', bodyShade: 'midDark' },
    { from: 5, to: 4, collarShade: 'midDark', bodyShade: 'dark' },
  ];

  // Unified rounded outer body silhouette for crisp clean rounded bottom edge
  const lowerShellPathD = buildRoundedPolygonPath(
    [
      topOuter[1],
      collarBottom[1],
      bodyBottom[1],
      bodyBottom[0],
      bodyBottom[5],
      bodyBottom[4],
      collarBottom[4],
      topOuter[4],
      topOuter[5],
      topOuter[0],
    ],
    14,
  );

  const collarFacets: TerrariumFacet[] = frontEdgeSpecs.map((edge) => ({
    id: `collar-${edge.from}-${edge.to}`,
    pathD: buildRoundedPolygonPath(
      [
        topOuter[edge.from],
        topOuter[edge.to],
        collarBottom[edge.to],
        collarBottom[edge.from],
      ],
      6,
    ),
    shade: edge.collarShade,
  }));

  const lowerFacets: TerrariumFacet[] = frontEdgeSpecs.map((edge) => ({
    id: `body-${edge.from}-${edge.to}`,
    pathD: buildRoundedPolygonPath(
      [
        collarBottom[edge.from],
        collarBottom[edge.to],
        bodyBottom[edge.to],
        bodyBottom[edge.from],
      ],
      8,
    ),
    shade: edge.bodyShade,
  }));

  // Smooth curved accent trim belt following the front rounded ceramic rim
  const c1 = collarBottom[1];
  const c0 = collarBottom[0];
  const c5 = collarBottom[5];
  const c4 = collarBottom[4];
  const accentBeltPathD = [
    `M ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}`,
    `Q ${((c1.x + c0.x) * 0.5 - 3).toFixed(1)} ${((c1.y + c0.y) * 0.5 + 3).toFixed(1)} ${c0.x.toFixed(1)} ${c0.y.toFixed(1)}`,
    `Q ${((c0.x + c5.x) * 0.5).toFixed(1)} ${(c0.y + 4).toFixed(1)} ${c5.x.toFixed(1)} ${c5.y.toFixed(1)}`,
    `Q ${((c5.x + c4.x) * 0.5 + 3).toFixed(1)} ${((c5.y + c4.y) * 0.5 + 3).toFixed(1)} ${c4.x.toFixed(1)} ${c4.y.toFixed(1)}`,
  ].join(' ');

  // Smooth rounded river pebbles nestled in the soil basin
  const pebbleSpecs: Array<{ x: number; y: number; rx: number; ry: number; shade: 'light' | 'midDark' | 'accent' }> = [
    { x: -26, y: -8, rx: 12, ry: 7.5, shade: 'midDark' },
    { x: 22, y: -11, rx: 13.5, ry: 8, shade: 'light' },
    { x: -3, y: 13, rx: 11, ry: 6.5, shade: 'accent' },
    { x: 30, y: 8, rx: 9.5, ry: 6, shade: 'midDark' },
    { x: -32, y: 11, rx: 9, ry: 5.8, shade: 'light' },
  ];

  const soilPebbles: TerrariumPebble[] = pebbleSpecs.map((spec, idx) => {
    const center = projectIso({ x: spec.x, y: spec.y, z: 8 }, originX, originY);
    return {
      id: `pebble-${idx}`,
      cx: center.x,
      cy: center.y,
      rx: spec.rx,
      ry: spec.ry,
      shade: spec.shade,
    };
  });

  return {
    castShadowPathD: buildRoundedPolygonPath(shadowOuter, 26),
    castShadowInnerPathD: buildRoundedPolygonPath(shadowInner, 18),
    haloRingPathD: buildRoundedPolygonPath(haloRing, 24),
    lowerShellPathD,
    lowerFacets,
    collarFacets,
    topRimOuterPathD: buildRoundedPolygonPath(topOuter, 24),
    topRimInnerPathD: buildRoundedPolygonPath(topInner, 20),
    soilBasinPathD: buildRoundedPolygonPath(soilRing, 18),
    soilPebbles,
    accentBeltPathD,
  };
}

interface LilyPetalProportions {
  readonly outerLength: number;
  readonly outerWidth: number;
  readonly innerLength: number;
  readonly innerWidth: number;
  readonly tipRoundness: number;
  readonly stamenLength: number;
  readonly hasSpeckles: boolean;
}

function getLilyProportions(variety: LilyVariety): LilyPetalProportions {
  switch (variety) {
    case 'imperial-lily':
      return {
        outerLength: 1.06,
        outerWidth: 0.36,
        innerLength: 0.96,
        innerWidth: 0.34,
        tipRoundness: 0.14,
        stamenLength: 0.56,
        hasSpeckles: true,
      };
    case 'stargazer-lily':
      return {
        outerLength: 1.04,
        outerWidth: 0.34,
        innerLength: 0.94,
        innerWidth: 0.32,
        tipRoundness: 0.12,
        stamenLength: 0.54,
        hasSpeckles: true,
      };
    case 'trumpet-lily':
      return {
        outerLength: 1.0,
        outerWidth: 0.32,
        innerLength: 0.92,
        innerWidth: 0.3,
        tipRoundness: 0.15,
        stamenLength: 0.52,
        hasSpeckles: false,
      };
    case 'calla-lily':
      return {
        outerLength: 0.98,
        outerWidth: 0.38,
        innerLength: 0.88,
        innerWidth: 0.35,
        tipRoundness: 0.17,
        stamenLength: 0.48,
        hasSpeckles: false,
      };
    case 'meadow-lily':
      return {
        outerLength: 1.02,
        outerWidth: 0.31,
        innerLength: 0.92,
        innerWidth: 0.29,
        tipRoundness: 0.14,
        stamenLength: 0.5,
        hasSpeckles: true,
      };
  }
}

/**
 * Generates an organic, smoothly rounded botanical lily tepal pointing upward (-Y)
 * from local (0, 0). Split into soft sunlit & shaded curved halves along a gentle central rib.
 */
function buildLilyPetal(
  id: string,
  tier: 'outer' | 'inner',
  angleDeg: number,
  length: number,
  halfWidth: number,
  tipRoundness: number,
  includeSpeckles: boolean,
): LilyPetalGeometry {
  const tipY = -length;
  const shoulderY = -length * 0.44;
  const upperY = -length * 0.82;
  const tipSpan = halfWidth * tipRoundness;

  // Full smooth rounded lily tepal outline (cubic Bézier curves, soft rounded apex)
  const fullPathD = [
    'M 0 0',
    `C ${(-halfWidth * 0.72).toFixed(1)} ${(-length * 0.14).toFixed(1)}, ${(-halfWidth * 1.15).toFixed(1)} ${shoulderY.toFixed(1)}, ${(-halfWidth * 0.68).toFixed(1)} ${upperY.toFixed(1)}`,
    `C ${(-halfWidth * 0.38).toFixed(1)} ${(-length * 0.97).toFixed(1)}, ${(-tipSpan).toFixed(1)} ${tipY.toFixed(1)}, 0 ${tipY.toFixed(1)}`,
    `C ${tipSpan.toFixed(1)} ${tipY.toFixed(1)}, ${(halfWidth * 0.38).toFixed(1)} ${(-length * 0.97).toFixed(1)}, ${(halfWidth * 0.68).toFixed(1)} ${upperY.toFixed(1)}`,
    `C ${(halfWidth * 1.15).toFixed(1)} ${shoulderY.toFixed(1)}, ${(halfWidth * 0.72).toFixed(1)} ${(-length * 0.14).toFixed(1)}, 0 0`,
    'Z',
  ].join(' ');

  // Left sunlit half of the lily petal
  const leftHalfPathD = [
    'M 0 0',
    `C ${(-halfWidth * 0.72).toFixed(1)} ${(-length * 0.14).toFixed(1)}, ${(-halfWidth * 1.15).toFixed(1)} ${shoulderY.toFixed(1)}, ${(-halfWidth * 0.68).toFixed(1)} ${upperY.toFixed(1)}`,
    `C ${(-halfWidth * 0.38).toFixed(1)} ${(-length * 0.97).toFixed(1)}, ${(-tipSpan).toFixed(1)} ${tipY.toFixed(1)}, 0 ${tipY.toFixed(1)}`,
    `Q ${(-halfWidth * 0.06).toFixed(1)} ${(-length * 0.48).toFixed(1)} 0 0`,
    'Z',
  ].join(' ');

  // Right softly shaded half of the lily petal
  const rightHalfPathD = [
    'M 0 0',
    `Q ${(-halfWidth * 0.06).toFixed(1)} ${(-length * 0.48).toFixed(1)} 0 ${tipY.toFixed(1)}`,
    `C ${tipSpan.toFixed(1)} ${tipY.toFixed(1)}, ${(halfWidth * 0.38).toFixed(1)} ${(-length * 0.97).toFixed(1)}, ${(halfWidth * 0.68).toFixed(1)} ${upperY.toFixed(1)}`,
    `C ${(halfWidth * 1.15).toFixed(1)} ${shoulderY.toFixed(1)}, ${(halfWidth * 0.72).toFixed(1)} ${(-length * 0.14).toFixed(1)}, 0 0`,
    'Z',
  ].join(' ');

  // Graceful curved central lily midrib vein
  const veinPathD = `M 0 ${(-length * 0.06).toFixed(1)} Q ${(-halfWidth * 0.07).toFixed(1)} ${(-length * 0.48).toFixed(1)} 0 ${(-length * 0.9).toFixed(1)}`;

  // Characteristic botanical lily freckles near the throat
  const speckles = includeSpeckles
    ? [
        { cx: -halfWidth * 0.24, cy: -length * 0.28, r: Math.max(1.2, length * 0.024) },
        { cx: halfWidth * 0.22, cy: -length * 0.34, r: Math.max(1.1, length * 0.022) },
        { cx: -halfWidth * 0.14, cy: -length * 0.44, r: Math.max(1.0, length * 0.02) },
        { cx: halfWidth * 0.12, cy: -length * 0.24, r: Math.max(1.1, length * 0.021) },
      ]
    : [];

  return {
    id,
    tier,
    angleDeg,
    fullPathD,
    leftHalfPathD,
    rightHalfPathD,
    veinPathD,
    speckles,
  };
}

/**
 * Procedurally constructs a 6-tepal botanical lily (3 outer + 3 inner gracefully rounded petals)
 * with 6 arching stamens and rounded pollen anthers radiating from the soft throat.
 */
export function generateLilyHeadGeometry(
  flowerId: string,
  variety: LilyVariety,
  radius: number,
): LilyHeadGeometry {
  const props = getLilyProportions(variety);
  const petals: LilyPetalGeometry[] = [];

  // 3 outer tepals (60°, 180°, 300°) behind
  for (let i = 0; i < 3; i += 1) {
    const angleDeg = 60 + i * 120;
    petals.push(
      buildLilyPetal(
        `${flowerId}-outer-${i}`,
        'outer',
        angleDeg,
        radius * props.outerLength,
        radius * props.outerWidth,
        props.tipRoundness,
        props.hasSpeckles,
      ),
    );
  }

  // 3 inner tepals (0°, 120°, 240°) nestled gracefully in front
  for (let i = 0; i < 3; i += 1) {
    const angleDeg = i * 120;
    petals.push(
      buildLilyPetal(
        `${flowerId}-inner-${i}`,
        'inner',
        angleDeg,
        radius * props.innerLength,
        radius * props.innerWidth,
        props.tipRoundness + 0.02,
        props.hasSpeckles,
      ),
    );
  }

  // 6 delicate curving stamens with rounded pollen anthers
  const stamens: LilyStamenGeometry[] = [];
  const stamenCount = 6;
  const stamenLen = radius * props.stamenLength;

  for (let i = 0; i < stamenCount; i += 1) {
    const angleDeg = 30 + i * (360 / stamenCount);
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    const curveSign = i % 2 === 0 ? 1 : -1;
    const ctrlRad = rad + curveSign * 0.22;

    const ctrlX = Math.cos(ctrlRad) * stamenLen * 0.58;
    const ctrlY = Math.sin(ctrlRad) * stamenLen * 0.58;
    const tipX = Math.cos(rad) * stamenLen;
    const tipY = Math.sin(rad) * stamenLen;

    stamens.push({
      id: `${flowerId}-stamen-${i}`,
      filamentPathD: `M 0 0 Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
      antherX: tipX,
      antherY: tipY,
      antherAngleDeg: angleDeg + curveSign * 22,
    });
  }

  return {
    petals,
    stamens,
    throatRadius: radius * 0.24,
    pistilRadius: radius * 0.1,
  };
}

export interface LeafTransform {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly angleDeg: number;
}

export interface DynamicStemResult {
  readonly pathD: string;
  readonly headX: number;
  readonly headY: number;
  readonly tipAngleDeg: number;
  readonly leafTransforms: readonly LeafTransform[];
}

export function computeDynamicStem(
  baseX: number,
  baseY: number,
  restHeadX: number,
  restHeadY: number,
  controlOffsetX: number,
  controlOffsetY: number,
  offsetX: number,
  offsetY: number,
  leaves: readonly LeafConfig[],
): DynamicStemResult {
  const headX = restHeadX + offsetX;
  const headY = restHeadY + offsetY;

  const midX = (baseX + headX) * 0.5;
  const midY = (baseY + headY) * 0.5;

  // Control point flexes strongly with head sway so stems arc dramatically in the wind
  const ctrlX = midX + controlOffsetX + offsetX * 0.38;
  const ctrlY = midY + controlOffsetY + offsetY * 0.26;

  const pathD = `M ${baseX.toFixed(1)} ${baseY.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${headX.toFixed(1)} ${headY.toFixed(1)}`;

  const tipDx = headX - ctrlX;
  const tipDy = headY - ctrlY;
  const tipAngleDeg = Math.atan2(tipDy, tipDx) * RAD_TO_DEG + 90;

  const leafTransforms: LeafTransform[] = leaves.map((leaf) => {
    const inv = 1 - leaf.t;
    const x = inv * inv * baseX + 2 * inv * leaf.t * ctrlX + leaf.t * leaf.t * headX;
    const y = inv * inv * baseY + 2 * inv * leaf.t * ctrlY + leaf.t * leaf.t * headY;

    const dx = 2 * inv * (ctrlX - baseX) + 2 * leaf.t * (headX - ctrlX);
    const dy = 2 * inv * (ctrlY - baseY) + 2 * leaf.t * (headY - ctrlY);
    const stemAngleDeg = Math.atan2(dy, dx) * RAD_TO_DEG + 90;

    return {
      id: leaf.id,
      x,
      y,
      angleDeg: stemAngleDeg + leaf.side * 42 + leaf.angleOffsetDeg * 0.35,
    };
  });

  return {
    pathD,
    headX,
    headY,
    tipAngleDeg,
    leafTransforms,
  };
}

export interface SoftLeafGeometry {
  readonly leftHalfPathD: string;
  readonly rightHalfPathD: string;
  readonly veinPathD: string;
}

/**
 * Generates a graceful, smoothly arching slender lily leaf with soft rounded contours.
 */
export function generateSoftLeafGeometry(leaf: LeafConfig): SoftLeafGeometry {
  const len = leaf.length;
  const w = leaf.width;
  const curveShift = leaf.side * w * 0.32;

  const leftHalfPathD = [
    'M 0 0',
    `C ${(-w * 0.95).toFixed(1)} ${(-len * 0.28).toFixed(1)}, ${(-w * 0.72 + curveShift).toFixed(1)} ${(-len * 0.72).toFixed(1)}, ${curveShift.toFixed(1)} ${(-len).toFixed(1)}`,
    `Q ${(curveShift * 0.45).toFixed(1)} ${(-len * 0.48).toFixed(1)} 0 0`,
    'Z',
  ].join(' ');

  const rightHalfPathD = [
    'M 0 0',
    `Q ${(curveShift * 0.45).toFixed(1)} ${(-len * 0.48).toFixed(1)} ${curveShift.toFixed(1)} ${(-len).toFixed(1)}`,
    `C ${(w * 0.72 + curveShift).toFixed(1)} ${(-len * 0.72).toFixed(1)}, ${(w * 0.95).toFixed(1)} ${(-len * 0.28).toFixed(1)}, 0 0`,
    'Z',
  ].join(' ');

  const veinPathD = `M 0 ${(-len * 0.05).toFixed(1)} Q ${(curveShift * 0.45).toFixed(1)} ${(-len * 0.48).toFixed(1)} ${(curveShift * 0.92).toFixed(1)} ${(-len * 0.92).toFixed(1)}`;

  return {
    leftHalfPathD,
    rightHalfPathD,
    veinPathD,
  };
}
