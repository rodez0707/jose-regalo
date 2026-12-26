import type { HapticsPort } from '../domain/types';

export const hapticsAdapter: HapticsPort = {
  triggerSelection(): void {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(15);
    }
  },

  triggerSubtleBloom(): void {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(8);
    }
  },
};
