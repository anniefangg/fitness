import { describe, expect, it } from '@jest/globals';

import { demoRoll } from '../roll';

const todayStart = Date.parse('2026-12-13T05:00:00.000Z');
const now = Date.parse('2026-12-13T07:00:00.000Z');

describe('demo camera roll', () => {
  it('spreads the seed photos back over today, never before the day starts', () => {
    const photos = demoRoll(todayStart, todayStart, now);
    expect(photos.length).toBeGreaterThan(3);
    expect(new Set(photos.map((p) => p.id)).size).toBe(photos.length);
    expect(photos[0].takenAt).toBe('2026-12-13T06:10:00.000Z');
    for (const p of photos) expect(Date.parse(p.takenAt)).toBeGreaterThanOrEqual(todayStart);
  });

  it('adds earlier days when the range reaches back, newest first', () => {
    const today = demoRoll(todayStart, todayStart, now);
    const all = demoRoll(todayStart - 34 * 86_400_000, todayStart, now);
    expect(all.length).toBe(today.length + 6);
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    const earlier = all.slice(today.length).map((p) => Date.parse(p.takenAt));
    expect(Math.max(...earlier)).toBeLessThan(todayStart);
    expect([...earlier].sort((a, b) => b - a)).toEqual(earlier);
  });
});
