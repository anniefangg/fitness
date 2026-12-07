import { describe, expect, it } from '@jest/globals';

import { palettes } from '../tokens';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const keysDeep = (o: object): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === 'object' ? keysDeep(v).map((s) => `${k}.${s}`) : [k],
  );

describe('palettes', () => {
  it('light and dark define the same tokens', () => {
    expect(keysDeep(palettes.dark).sort()).toEqual(keysDeep(palettes.light).sort());
  });

  it.each(['light', 'dark'] as const)('%s text is readable on paper', (scheme) => {
    const p = palettes[scheme];
    expect(contrast(p.ink, p.paper)).toBeGreaterThanOrEqual(7);
    expect(contrast(p.inkSoft, p.paper)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(p.accentInk, p.accent)).toBeGreaterThanOrEqual(4.5);
  });
});
