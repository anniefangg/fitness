import { describe, expect, it } from '@jest/globals';

import { addDays, localDayOf } from '../../domain/day';
import { buildSeed, DEMO_TZ } from '../seed';

const NOW = '2026-12-07T15:00:00.000Z';

describe('demo seed', () => {
  const seed = buildSeed(NOW);
  const today = localDayOf(NOW, DEMO_TZ);
  const confirmed = seed.meals.filter((m) => m.status === 'confirmed');
  const dayOf = (iso: string) => localDayOf(iso, DEMO_TZ);
  const kcalOn = (day: string) =>
    confirmed
      .filter((m) => dayOf(m.eaten_at) === day)
      .flatMap((m) => m.items)
      .reduce((n, it) => n + it.kcal, 0);

  it('logs 11 of the last 13 days and 5 of the last 7', () => {
    const days = new Set(confirmed.map((m) => dayOf(m.eaten_at)));
    expect(days.size).toBe(11);
    const week = Array.from({ length: 7 }, (_, i) => addDays(today, -i));
    expect(week.filter((d) => days.has(d)).length).toBe(5);
    expect(days.has(addDays(today, -4))).toBe(false);
    expect(days.has(addDays(today, -6))).toBe(false);
  });

  it('has today with breakfast and lunch plus one photo draft', () => {
    const todays = confirmed.filter((m) => dayOf(m.eaten_at) === today).map((m) => m.meal_type);
    expect(todays.sort()).toEqual(['breakfast', 'lunch']);
    const drafts = seed.meals.filter((m) => m.status === 'draft');
    expect(drafts).toHaveLength(1);
    expect(drafts[0].source).toBe('photo');
    expect(drafts[0].photo_paths).toHaveLength(1);
    expect(dayOf(drafts[0].eaten_at)).toBe(today);
  });

  it('puts exactly one day over the 1,900 kcal target, near 2,150', () => {
    const over = Array.from(new Set(confirmed.map((m) => dayOf(m.eaten_at))))
      .map((d) => kcalOn(d))
      .filter((k) => k > seed.goals.kcal);
    expect(over).toHaveLength(1);
    expect(over[0]).toBeGreaterThan(2050);
    expect(over[0]).toBeLessThan(2300);
  });

  it('mixes sources and keeps items consistent with their source', () => {
    const sources = new Set(confirmed.map((m) => m.source));
    expect([...sources].sort()).toEqual(['barcode', 'manual', 'photo', 'relog', 'text']);
    for (const m of confirmed) {
      expect(m.items.length).toBeGreaterThan(0);
      for (const it of m.items) {
        if (it.item_source === 'barcode') expect(it.barcode).not.toBeNull();
        if (it.item_source === 'ai') expect(it.ai_original).not.toBeNull();
      }
    }
    expect(seed.saved.map((s) => s.name)).toEqual([
      'usual breakfast',
      'post-spin lunch',
      'flat white',
    ]);
  });
});
