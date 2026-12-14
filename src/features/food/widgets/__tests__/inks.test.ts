import { describe, expect, it } from '@jest/globals';

import { palettes } from '@/theme';

import { DEFAULT_WIDGET_INKS } from '../inks';

describe('widget inks', () => {
  it('start out equal to the design tokens', () => {
    for (const scheme of ['light', 'dark'] as const) {
      expect(DEFAULT_WIDGET_INKS[scheme]).toEqual({
        paper: palettes[scheme].paper,
        ink: palettes[scheme].ink,
        faint: palettes[scheme].inkFaint,
      });
    }
  });
});
