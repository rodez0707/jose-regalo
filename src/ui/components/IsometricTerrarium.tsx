import type { TerrariumFacet, TerrariumGeometry } from '../../domain/isometric';

function getFacetFill(shade: TerrariumFacet['shade']): { fill: string; opacity: number } {
  switch (shade) {
    case 'light':
      return { fill: 'var(--bg-secondary)', opacity: 0.98 };
    case 'midLight':
      return { fill: 'var(--bg-elevated)', opacity: 0.97 };
    case 'midDark':
      return { fill: 'var(--border-subtle)', opacity: 0.95 };
    case 'dark':
      return { fill: 'var(--text-muted)', opacity: 0.44 };
    case 'rim':
      return { fill: 'var(--bg-secondary)', opacity: 1 };
    case 'soil':
      return { fill: 'var(--text-primary)', opacity: 0.16 };
    case 'accent':
      return { fill: 'var(--accent-hover)', opacity: 0.8 };
  }
}

interface TerrariumShadowProps {
  readonly geometry: TerrariumGeometry;
}

export function TerrariumShadow({ geometry }: TerrariumShadowProps) {
  return (
    <g data-anim="terrarium-shadow" aria-hidden="true">
      {/* Soft-cornered projected isometric shadow on the floating plane */}
      <path
        d={geometry.castShadowPathD}
        fill="var(--text-primary)"
        fillOpacity={0.09}
      />
      <path
        d={geometry.castShadowInnerPathD}
        fill="var(--text-primary)"
        fillOpacity={0.13}
      />
    </g>
  );
}

interface TerrariumBackProps {
  readonly geometry: TerrariumGeometry;
}

export function TerrariumBack({ geometry }: TerrariumBackProps) {
  return (
    <g className="terrarium-smooth" aria-hidden="true">
      {/* Soft rounded levitating halo ring beneath the ceramic planter */}
      <path
        data-anim="terrarium-halo"
        d={geometry.haloRingPathD}
        fill="none"
        stroke="var(--accent-hover)"
        strokeWidth={1.6}
        strokeOpacity={0.55}
        strokeDasharray="6 7"
        strokeLinecap="round"
      />

      {/* Rounded top outer ceramic rim */}
      <path
        d={geometry.topRimOuterPathD}
        fill="var(--bg-secondary)"
        stroke="var(--border-subtle)"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />

      {/* Inner recessed rim & soil basin */}
      <path
        d={geometry.topRimInnerPathD}
        fill="var(--bg-elevated)"
        stroke="var(--border-subtle)"
        strokeWidth={1}
      />
      <path
        d={geometry.soilBasinPathD}
        fill="var(--text-primary)"
        fillOpacity={0.15}
      />

      {/* Smooth rounded river pebbles inside the planter basin */}
      {geometry.soilPebbles.map((pebble) => {
        const style = getFacetFill(pebble.shade);
        return (
          <ellipse
            key={pebble.id}
            cx={pebble.cx}
            cy={pebble.cy}
            rx={pebble.rx}
            ry={pebble.ry}
            fill={style.fill}
            fillOpacity={style.opacity}
            stroke="var(--border-subtle)"
            strokeWidth={0.8}
          />
        );
      })}
    </g>
  );
}

interface TerrariumFrontProps {
  readonly geometry: TerrariumGeometry;
}

export function TerrariumFront({ geometry }: TerrariumFrontProps) {
  return (
    <g className="terrarium-smooth" aria-hidden="true">
      {/* Soft unified rounded ceramic body backdrop so facet seams stay silky smooth */}
      <path
        d={geometry.lowerShellPathD}
        fill="var(--bg-elevated)"
        stroke="var(--border-subtle)"
        strokeWidth={1.3}
        strokeLinejoin="round"
      />

      {/* Lower tapered softly rounded ceramic faces */}
      {geometry.lowerFacets.map((facet) => {
        const style = getFacetFill(facet.shade);
        return (
          <path
            key={facet.id}
            d={facet.pathD}
            fill={style.fill}
            fillOpacity={style.opacity}
            stroke="var(--border-subtle)"
            strokeWidth={0.9}
            strokeLinejoin="round"
          />
        );
      })}

      {/* Upper softly rounded ceramic collar lip */}
      {geometry.collarFacets.map((facet) => {
        const style = getFacetFill(facet.shade);
        return (
          <path
            key={facet.id}
            d={facet.pathD}
            fill={style.fill}
            fillOpacity={style.opacity}
            stroke="var(--border-subtle)"
            strokeWidth={0.9}
            strokeLinejoin="round"
          />
        );
      })}

      {/* Smooth curved golden/accent trim along the ceramic collar */}
      <path
        d={geometry.accentBeltPathD}
        fill="none"
        stroke="var(--accent-hover)"
        strokeWidth={2.3}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity={0.82}
      />
    </g>
  );
}
