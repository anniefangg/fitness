import { describe, expect, it } from '@jest/globals';

import { demoRoll } from '../roll';

describe('demo camera roll', () => {
  it('spreads the seed photos back over today, never before the day starts', () => {
    const start = Date.parse('2026-12-13T05:00:00.000Z');
    const now = Date.parse('2026-12-13T07:00:00.000Z');
    const photos = demoRoll(start, now);
    expect(photos.length).toBeGreaterThan(3);
    expect(new Set(photos.map((p) => p.id)).size).toBe(photos.length);
    expect(photos[0].takenAt).toBe('2026-12-13T06:10:00.000Z');
    for (const p of photos) expect(Date.parse(p.takenAt)).toBeGreaterThanOrEqual(start);
  });
});
