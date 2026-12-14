import { describe, expect, it } from '@jest/globals';

import {
  cellAt,
  daySeed,
  plantFor,
  recentDays,
  widgetDayLabels,
  writtenLabel,
  yearDays,
  yearGarden,
  yearOf,
} from '../garden';
import type { Meal } from '../types';

const meal = (id: string, eatenAt: string, status: Meal['status'] = 'confirmed'): Meal => ({
  id,
  eaten_at: eatenAt,
  eaten_tz: 'Europe/London',
  meal_type: 'lunch',
  source: 'photo',
  status,
  photo_paths: [],
  note: null,
  created_at: eatenAt,
  updated_at: eatenAt,
  items: [],
});

describe('year garden', () => {
  it('has every day of the year, leap years included', () => {
    expect(yearDays(2026)).toHaveLength(365);
    expect(yearDays(2028)).toHaveLength(366);
    expect(yearDays(2026)[0]).toBe('2026-01-01');
    expect(yearDays(2026)[364]).toBe('2026-12-31');
    expect(yearOf('2026-12-13')).toBe(2026);
  });

  it('trusts the meals in memory inside the loaded window and the server before it', () => {
    const garden = yearGarden(
      2026,
      '2026-12-13',
      // The server still lists the 10th (its meal was just deleted) and an old day.
      ['2026-03-02', '2026-12-10'],
      [meal('a', '2026-12-12T12:00:00Z'), meal('d', '2026-12-13T12:00:00Z', 'draft')],
      'Europe/London',
      '2026-11-09',
    );
    const on = (day: string) => garden.find((d) => d.day === day);
    expect(on('2026-03-02')?.written).toBe(true);
    expect(on('2026-12-10')?.written).toBe(false);
    expect(on('2026-12-12')?.written).toBe(true);
    // A draft is not written.
    expect(on('2026-12-13')?.written).toBe(false);
  });

  it('leaves days still to come as dots', () => {
    const garden = yearGarden(
      2026,
      '2026-12-13',
      ['2026-12-20'],
      [],
      'Europe/London',
      '2026-11-09',
    );
    const later = garden.find((d) => d.day === '2026-12-20');
    expect(later).toEqual({ day: '2026-12-20', written: false, future: true });
    expect(garden.filter((d) => d.future)).toHaveLength(18);
  });

  it('grows the same plant on the same day, and uses the whole set', () => {
    expect(plantFor('2026-12-13', 25)).toBe(plantFor('2026-12-13', 25));
    expect(daySeed('2026-12-13')).not.toBe(daySeed('2026-12-14'));
    const used = new Set(yearDays(2026).map((d) => plantFor(d, 25)));
    expect(used.size).toBe(25);
  });

  it('finds the cell under a touch', () => {
    expect(cellAt(5, 5, 20, 15, 365)).toBe(0);
    expect(cellAt(45, 25, 20, 15, 365)).toBe(17);
    expect(cellAt(310, 5, 20, 15, 365)).toBeNull();
    expect(cellAt(150, 485, 20, 15, 365)).toBeNull();
    expect(cellAt(-1, 5, 20, 15, 365)).toBeNull();
  });

  it('takes the last days up to today for the lock screen strip', () => {
    const garden = yearGarden(2026, '2026-12-13', [], [], 'Europe/London', '2026-11-09');
    const recent = recentDays(garden, '2026-12-13', 70);
    expect(recent).toHaveLength(70);
    expect(recent[69].day).toBe('2026-12-13');
    expect(recent[0].day).toBe('2026-10-05');
    const january = yearGarden(2026, '2026-01-03', [], [], 'Europe/London', '2025-11-30');
    expect(recentDays(january, '2026-01-03', 70)).toHaveLength(3);
  });

  it('words a day and a count for the widgets', () => {
    expect(widgetDayLabels('2026-12-13')).toEqual({ weekday: 'sunday', date: '13.12' });
    expect(widgetDayLabels('2026-02-02')).toEqual({ weekday: 'monday', date: '02.02' });
    expect(writtenLabel(1)).toBe('1 day written');
    expect(writtenLabel(213)).toBe('213 days written');
  });
});
