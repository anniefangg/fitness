import { describe, expect, it } from '@jest/globals';

import { byTakenAsc, dayWindowMs, libraryTimeToIso, traySlotX } from '../roll';

describe('camera roll', () => {
  it('covers the local day, not the UTC day', () => {
    const w = dayWindowMs('2026-12-13', 'America/Toronto');
    expect(new Date(w.start).toISOString()).toBe('2026-12-13T05:00:00.000Z');
    expect(new Date(w.end).toISOString()).toBe('2026-12-14T05:00:00.000Z');
  });

  it('a day with a clock change is 23 hours long', () => {
    const w = dayWindowMs('2026-03-29', 'Europe/London');
    expect((w.end - w.start) / 3_600_000).toBe(23);
  });

  it('reads library times in milliseconds or seconds', () => {
    expect(libraryTimeToIso(1797202800000)).toBe('2026-12-13T23:00:00.000Z');
    expect(libraryTimeToIso(1797202800)).toBe('2026-12-13T23:00:00.000Z');
  });

  it('places tray slots side by side, then against the right edge', () => {
    expect(traySlotX(0, 96, 8, 327)).toBe(0);
    expect(traySlotX(2, 96, 8, 327)).toBe(208);
    expect(traySlotX(3, 96, 8, 327)).toBe(231);
    expect(traySlotX(9, 96, 8, 327)).toBe(231);
  });

  it('orders photos oldest first', () => {
    const photos = [
      { id: 'b', uri: '', takenAt: '2026-12-13T18:00:00.000Z' },
      { id: 'a', uri: '', takenAt: '2026-12-13T13:00:00.000Z' },
    ];
    expect(photos.sort(byTakenAsc).map((p) => p.id)).toEqual(['a', 'b']);
  });
});
