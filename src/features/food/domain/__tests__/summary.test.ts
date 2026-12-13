import { describe, expect, it } from '@jest/globals';

import {
  correctionStats,
  daySummary,
  macroSplit,
  mealDay,
  mealKcal,
  mealTitle,
  mealTitleShort,
  daysGarden,
  weekSummary,
} from '../summary';
import type { AiItem, Meal, MealItemRow } from '../types';
import { EMPTY_MACROS } from '../types';

const LONDON = 'Europe/London';

let n = 0;
const item = (
  mealId: string,
  name: string,
  kcal: number,
  macros: Partial<MealItemRow> = {},
): MealItemRow => ({
  id: `i${(n += 1)}`,
  meal_id: mealId,
  name,
  portion_desc: null,
  grams: 100,
  kcal,
  protein_g: 10,
  carbs_g: 20,
  fat_g: 5,
  confidence: 'high',
  item_source: 'ai',
  barcode: null,
  ai_original: null,
  position: n,
  ...macros,
});

const meal = (
  id: string,
  eatenAt: string,
  items: MealItemRow[],
  status: Meal['status'] = 'confirmed',
  eatenTz = LONDON,
): Meal => ({
  id,
  eaten_at: eatenAt,
  eaten_tz: eatenTz,
  meal_type: 'lunch',
  source: 'photo',
  status,
  photo_paths: [],
  note: null,
  created_at: eatenAt,
  updated_at: eatenAt,
  items,
});

const meals: Meal[] = [
  meal('a', '2026-12-01T08:00:00Z', [
    item('a', 'Eggs', 150),
    item('a', 'Sourdough', 120),
    item('a', 'Butter', 34),
  ]),
  meal('b', '2026-12-01T23:30:00Z', [item('b', 'Crisps', 200)]), // still 1 Dec in London
  meal('c', '2026-12-02T12:00:00Z', [item('c', 'Soup', 300)], 'draft'), // excluded
  meal('d', '2026-12-03T23:30:00-05:00', [item('d', 'Late snack', 100)]), // 04:30Z on 4 Dec: 4 Dec in London
];

/** The same meals with no zone of their own, so the fallback `tz` decides the day. */
const zoneless = meals.map((m) => ({ ...m, eaten_tz: '' }));

describe('mealKcal and mealTitle', () => {
  it('sums kcal', () => {
    expect(mealKcal(meals[0])).toBe(304);
  });

  it('names the first two items and counts the rest', () => {
    expect(mealTitle(meals[0])).toBe('eggs, sourdough + 1 more');
    expect(mealTitle(meals[1])).toBe('crisps');
    expect(
      mealTitle(meal('x', '2026-12-01T08:00:00Z', [item('x', 'Eggs', 1), item('x', 'Toast', 1)])),
    ).toBe('eggs, toast');
    expect(mealTitle(meal('y', '2026-12-01T08:00:00Z', []))).toBe('meal');
    expect(mealTitle({ ...meal('z', '2026-12-01T08:00:00Z', []), note: 'leftovers' })).toBe(
      'leftovers',
    );
  });

  it('respects item position', () => {
    const m = meal('p', '2026-12-01T08:00:00Z', [
      item('p', 'Second', 1, { position: 2 }),
      item('p', 'First', 1, { position: 1 }),
    ]);
    expect(mealTitle(m)).toBe('first, second');
  });

  it('lowercases the first letter but keeps a leading brand token', () => {
    const m = meal('b', '2026-12-01T08:00:00Z', [
      item('b', 'Pret Chicken & Avocado Sandwich', 1),
      item('b', "McVitie's digestive", 1),
      item('b', 'Flat white', 1),
    ]);
    expect(mealTitle(m)).toBe("Pret chicken & avocado sandwich, McVitie's digestive + 1 more");
    expect(mealTitle(meal('c', '2026-12-01T08:00:00Z', [item('c', 'Flat white', 1)]))).toBe(
      'flat white',
    );
  });
});

describe('mealTitleShort', () => {
  it('names the first item and counts the rest, the count held with non-breaking spaces', () => {
    expect(mealTitleShort(meals[0])).toBe('eggs + 2 more');
    expect(mealTitleShort(meals[1])).toBe('crisps');
    const short = mealTitleShort(
      meal('x', '2026-12-01T08:00:00Z', [item('x', 'Porridge oats', 1), item('x', 'Milk', 1)]),
    );
    expect(short).toBe('porridge oats + 1 more');
    // The only ordinary space is the one before "+", so "more" can never be orphaned.
    expect(short.split(' ')).toEqual(['porridge', 'oats', '+ 1 more']);
  });

  it('falls back to the note, then "meal", and keeps only the brand token', () => {
    expect(mealTitleShort(meal('y', '2026-12-01T08:00:00Z', []))).toBe('meal');
    expect(mealTitleShort({ ...meal('z', '2026-12-01T08:00:00Z', []), note: 'leftovers' })).toBe(
      'leftovers',
    );
    expect(
      mealTitleShort(
        meal('b', '2026-12-01T08:00:00Z', [
          item('b', 'Second', 1, { position: 2 }),
          item('b', 'Pret Chicken & Avocado Sandwich', 1, { position: 1 }),
        ]),
      ),
    ).toBe('Pret chicken & avocado sandwich + 1 more');
  });
});

describe('daySummary', () => {
  it('counts only confirmed meals on that local day', () => {
    const d = daySummary(meals, '2026-12-01', LONDON);
    expect(d).toEqual({
      day: '2026-12-01',
      meal_count: 2,
      kcal: 504,
      protein_g: 40,
      carbs_g: 80,
      fat_g: 20,
    });
    expect(daySummary(meals, '2026-12-02', LONDON)).toEqual({
      ...EMPTY_MACROS,
      day: '2026-12-02',
      meal_count: 0,
    });
  });

  it('falls back to the given tz for meals without eaten_tz', () => {
    expect(daySummary(zoneless, '2026-12-03', 'America/Toronto').meal_count).toBe(1);
    expect(daySummary(zoneless, '2026-12-03', LONDON).meal_count).toBe(0);
    expect(daySummary(zoneless, '2026-12-04', LONDON).meal_count).toBe(1);
  });

  it('keeps a London 23:30 meal on its London day when the device is in Toronto', () => {
    // 23:30 London on 1 Dec is 18:30 in Toronto: same day either way. The sharp case
    // is the reverse: a 00:30 London snack is still 1 Dec in Toronto, yet it belongs
    // to 2 Dec because that is where it was eaten.
    const late = meal('late', '2026-12-01T23:30:00Z', [item('late', 'Crisps', 200)]);
    const afterMidnight = meal('am', '2026-12-02T00:30:00Z', [item('am', 'Toast', 100)]);
    const TORONTO = 'America/Toronto';
    expect(mealDay(late, TORONTO)).toBe('2026-12-01');
    expect(mealDay(afterMidnight, TORONTO)).toBe('2026-12-02');
    expect(daySummary([late, afterMidnight], '2026-12-01', TORONTO).meal_count).toBe(1);
    expect(daySummary([late, afterMidnight], '2026-12-02', TORONTO).meal_count).toBe(1);
    // A meal actually eaten in Toronto at 23:30 stays on the Toronto day in London.
    const toronto = meal(
      't',
      '2026-12-03T23:30:00-05:00',
      [item('t', 'x', 1)],
      'confirmed',
      TORONTO,
    );
    expect(mealDay(toronto, LONDON)).toBe('2026-12-03');
    expect(daySummary([toronto], '2026-12-03', LONDON).meal_count).toBe(1);
  });

  it("weekSummary groups by each meal's own zone", () => {
    const toronto = meal(
      't',
      '2026-12-03T23:30:00-05:00',
      [item('t', 'x', 100)],
      'confirmed',
      'America/Toronto',
    );
    const w = weekSummary([toronto], '2026-12-04', LONDON);
    expect(w.days.map((d) => d.kcal)).toEqual([0, 0, 0, 0, 0, 100, 0]);
  });
});

describe('weekSummary', () => {
  it('returns 7 zero-filled days, oldest first, and averages over logged days only', () => {
    const w = weekSummary(meals, '2026-12-04', LONDON);
    expect(w.days.map((d) => d.day)).toEqual([
      '2026-11-28',
      '2026-11-29',
      '2026-11-30',
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
    ]);
    // meal d was eaten in London (eaten_tz), so it lands on 4 Dec.
    expect(w.days.map((d) => d.kcal)).toEqual([0, 0, 0, 504, 0, 0, 100]);
    expect(w.loggedDays).toBe(2);
    expect(w.average).toEqual({ kcal: 302, protein_g: 25, carbs_g: 50, fat_g: 12.5 });
    const { protein, carbs, fat } = w.split;
    expect(protein + carbs + fat).toBeCloseTo(1, 10);
    // 25*4 = 100, 50*4 = 200, 12.5*9 = 112.5 → total 412.5
    expect(protein).toBeCloseTo(100 / 412.5);
    expect(carbs).toBeCloseTo(200 / 412.5);
    expect(fat).toBeCloseTo(112.5 / 412.5);
  });

  it('is all zeros when nothing is logged', () => {
    const w = weekSummary([], '2026-12-04', LONDON);
    expect(w.days).toHaveLength(7);
    expect(w.loggedDays).toBe(0);
    expect(w.average).toEqual(EMPTY_MACROS);
    expect(w.split).toEqual({ protein: 0, carbs: 0, fat: 0 });
    expect(weekSummary([meals[2]], '2026-12-04', LONDON).loggedDays).toBe(0);
  });

  it('macroSplit of zero macros is all zero', () => {
    expect(macroSplit(EMPTY_MACROS)).toEqual({ protein: 0, carbs: 0, fat: 0 });
  });
});

describe('correctionStats', () => {
  const orig = (name: string, kcal: number): AiItem => ({
    name,
    portion_desc: '',
    grams: 100,
    kcal,
    protein_g: 0,
    carbs_g: 0,
    fat_g: 0,
    confidence: 'medium',
  });

  it('measures how often and how far the AI estimate was changed', () => {
    const items: MealItemRow[] = [
      item('m', 'Eggs', 150, { ai_original: orig('Eggs', 150) }), // untouched
      item('m', 'Eggs', 150.4, { ai_original: orig('Eggs', 150) }), // < 1 kcal: untouched
      item('m', 'Rice', 300, { ai_original: orig('Rice', 200) }), // kcal corrected
      item('m', 'Brown rice', 200, { ai_original: orig('Rice', 200) }), // renamed
      item('m', 'Olive oil', 40), // manual: ignored
    ];
    const s = correctionStats(items, '2026-01-01T00:00:00Z');
    expect(s.n).toBe(4);
    expect(s.editedShare).toBe(0.5);
    expect(s.meanAbsKcalCorrection).toBe(25.1);
  });

  it('is zero with no AI items', () => {
    expect(correctionStats([item('m', 'Oil', 40)], '2026-01-01T00:00:00Z')).toEqual({
      editedShare: 0,
      meanAbsKcalCorrection: 0,
      n: 0,
    });
  });

  it('filters by meal eaten_at when meals are given', () => {
    const items = [
      item('old', 'Eggs', 160, { ai_original: orig('Eggs', 150) }),
      item('new', 'Eggs', 150, { ai_original: orig('Eggs', 150) }),
    ];
    const ms = [
      { id: 'old', eaten_at: '2026-01-01T00:00:00Z' },
      { id: 'new', eaten_at: '2026-12-01T00:00:00Z' },
    ];
    expect(correctionStats(items, '2026-06-01T00:00:00Z', ms)).toEqual({
      editedShare: 0,
      meanAbsKcalCorrection: 0,
      n: 1,
    });
    expect(correctionStats(items, '2025-06-01T00:00:00Z', ms).n).toBe(2);
  });
});

describe('daysGarden', () => {
  it('gives five weeks ending today, oldest first', () => {
    const g = daysGarden(meals, '2026-12-04', LONDON);
    expect(g).toHaveLength(35);
    expect(g[0].day).toBe('2026-10-31');
    expect(g[34].day).toBe('2026-12-04');
  });

  it('marks a day written only when it has a confirmed meal', () => {
    const g = daysGarden(meals, '2026-12-04', LONDON, 4);
    expect(g).toEqual([
      { day: '2026-12-01', written: true },
      { day: '2026-12-02', written: false }, // a draft is not written
      { day: '2026-12-03', written: false },
      { day: '2026-12-04', written: true },
    ]);
  });
});
