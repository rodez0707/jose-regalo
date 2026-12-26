import { useEffect, useState } from 'react';
import { SCENE_HEIGHT, SCENE_WIDTH } from '../domain/springPhysics';

export interface ResponsiveViewBox {
  readonly viewBox: string;
  readonly isPortrait: boolean;
}

const LANDSCAPE_VIEWBOX = `0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`;
// Tighter horizontal crop centered on x=400 so the lily bouquet fills ~50% of portrait phone screens
const PORTRAIT_VIEWBOX = '155 45 490 770';

function computeResponsiveViewBox(): ResponsiveViewBox {
  if (typeof window === 'undefined') {
    return { viewBox: LANDSCAPE_VIEWBOX, isPortrait: false };
  }
  const isPortrait = window.innerHeight > window.innerWidth * 1.05;
  return {
    viewBox: isPortrait ? PORTRAIT_VIEWBOX : LANDSCAPE_VIEWBOX,
    isPortrait,
  };
}

export function useResponsiveViewBox(): ResponsiveViewBox {
  const [state, setState] = useState<ResponsiveViewBox>(computeResponsiveViewBox);

  useEffect(() => {
    const handleResize = () => {
      setState((prev) => {
        const next = computeResponsiveViewBox();
        return prev.isPortrait === next.isPortrait ? prev : next;
      });
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return state;
}
