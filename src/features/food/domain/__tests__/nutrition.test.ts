import { describe, expect, it } from '@jest/globals';

import {
  aiItemToDraft,
  draftFromRow,
  fromPer100g,
  lowerFirst,
  manualItem,
  newLocalId,
  oilQuickAdd,
  parseTimes,
  scaleItem,
  setGrams,
  splitAside,
  sumMacros,
  timesItem,
} from '../nutrition';
import type { AiItem, DraftItem, MealItemRow } from '../types';

const ai: AiItem = {
  name: 'Scrambled eggs',
  portion_desc: '2 large eggs',
  grams: 100,
  kcal: 149,
  protein_g: 13.1,
  carbs_g: 1.6,
  fat_g: 10.3,
  confidence: 'high',
};

const draft = (): DraftItem => aiItemToDraft(ai, 0);

describe('scaleItem', () => {
  it('scales grams and macros from the base; the factor is absolute, not compounding', () => {
    const half = scaleItem(draft(), 0.5);
    expect(half.grams).toBe(50);
    expect(half.kcal).toBe(75); // 74.5 rounds to 75
    expect(half.protein_g).toBe(6.6);
    expect(half.carbs_g).toBe(0.8);
    expect(half.fat_g).toBe(5.2);
    expect(half.scale).toBe(0.5);
    const double = scaleItem(half, 2);
    expect(double.scale).toBe(2);
    expect(double.grams).toBe(200);
    expect(double.kcal).toBe(298); // 2 × the base 149, not 4 × the half
    const back = scaleItem(double, 1);
    expect(back).toMatchObject({ grams: 100, kcal: 149, protein_g: 13.1, scale: 1 });
  });

  it('½ then 2× then 1× returns the original numbers for a manual 7 kcal item', () => {
    const tiny = manualItem('Mint', { kcal: 7, protein_g: 0.1, carbs_g: 1.7, fat_g: 0 }, 3);
    const half = scaleItem(tiny, 0.5);
    expect(half).toMatchObject({ kcal: 4, protein_g: 0.1, carbs_g: 0.9, grams: 1.5, scale: 0.5 });
    const double = scaleItem(half, 2);
    expect(double).toMatchObject({ kcal: 14, protein_g: 0.2, carbs_g: 3.4, grams: 6, scale: 2 });
    expect(scaleItem(double, 1)).toMatchObject({
      kcal: 7,
      protein_g: 0.1,
      carbs_g: 1.7,
      fat_g: 0,
      grams: 3,
      scale: 1,
    });
  });

  it('freezes a base-less item as its own base on first use', () => {
    const { base: _dropped, ...bare } = draft();
    const half = scaleItem(bare, 0.5);
    expect(half.base).toEqual({
      kcal: 149,
      protein_g: 13.1,
      carbs_g: 1.6,
      fat_g: 10.3,
      grams: 100,
    });
    expect(scaleItem(half, 1).kcal).toBe(149);
  });

  it('leaves null grams alone and keeps ai_original untouched', () => {
    const noGrams = { ...draft(), grams: null, base: { ...ai, grams: null } };
    const out = scaleItem(noGrams, 1.5);
    expect(out.grams).toBeNull();
    expect(out.kcal).toBe(224);
    expect(out.ai_original).toEqual(ai);
  });
});

describe('setGrams', () => {
  it('rescales macros proportionally from the base grams', () => {
    const out = setGrams(draft(), 150);
    expect(out.grams).toBe(150);
    expect(out.kcal).toBe(224);
    expect(out.protein_g).toBe(19.7);
    expect(out.scale).toBe(1.5);
    // Then from the same base again, not from the 150 g copy.
    expect(setGrams(out, 100)).toMatchObject({ grams: 100, kcal: 149, scale: 1 });
  });

  it('falls back to the AI per-gram values when grams are missing or 0', () => {
    const { base: _dropped, ...noBase } = draft();
    const zero = { ...noBase, grams: 0, kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0 };
    const out = setGrams(zero, 50);
    expect(out.kcal).toBe(75);
    expect(out.fat_g).toBe(5.2);
    expect(out.scale).toBe(0.5);
  });

  it('leaves macros as they are when there is nothing to scale from', () => {
    const { base: _dropped, ...manual } = oilQuickAdd('oil', 'tsp');
    const bare = { ...manual, grams: null, ai_original: null };
    const out = setGrams(bare, 20);
    expect(out.grams).toBe(20);
    expect(out.kcal).toBe(40);
    expect(out.fat_g).toBe(4.5);
  });

  it('clamps negative grams to 0', () => {
    const out = setGrams(draft(), -5);
    expect(out.grams).toBe(0);
    expect(out.kcal).toBe(0);
  });
});

describe('sumMacros and fromPer100g', () => {
  it('sums and rounds', () => {
    const total = sumMacros([
      { kcal: 100, protein_g: 1.25, carbs_g: 2.5, fat_g: 0.05 },
      { kcal: 50.4, protein_g: 1.25, carbs_g: 2.5, fat_g: 0.05 },
    ]);
    expect(total).toEqual({ kcal: 150, protein_g: 2.5, carbs_g: 5, fat_g: 0.1 });
    expect(sumMacros([])).toEqual({ kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0 });
  });

  it('scales per-100g values to a weight', () => {
    expect(fromPer100g({ kcal: 350, protein_g: 10, carbs_g: 60, fat_g: 7.5 }, 40)).toEqual({
      kcal: 140,
      protein_g: 4,
      carbs_g: 24,
      fat_g: 3,
    });
  });
});

describe('oilQuickAdd', () => {
  it('has the fixed values for oil and butter', () => {
    const oilTsp = oilQuickAdd('oil', 'tsp');
    expect(oilTsp).toMatchObject({ grams: 4.5, kcal: 40, fat_g: 4.5, protein_g: 0, carbs_g: 0 });
    expect(oilQuickAdd('oil', 'tbsp')).toMatchObject({ grams: 13.5, kcal: 120, fat_g: 13.5 });
    expect(oilQuickAdd('butter', 'tsp')).toMatchObject({ grams: 4.7, kcal: 34, fat_g: 3.8 });
    expect(oilQuickAdd('butter', 'tbsp')).toMatchObject({ grams: 14, kcal: 102, fat_g: 11.5 });
    expect(oilTsp.item_source).toBe('manual');
    expect(oilTsp.confidence).toBe('medium');
    expect(oilTsp.scale).toBe(1);
    expect(oilTsp.ai_original).toBeNull();
    expect(oilTsp.base).toEqual({ kcal: 40, protein_g: 0, carbs_g: 0, fat_g: 4.5, grams: 4.5 });
  });
});

describe('aiItemToDraft and draftFromRow', () => {
  it('keeps the ai original, freezes it as the base and starts at scale 1', () => {
    const d = aiItemToDraft(ai, 2);
    expect(d.ai_original).toEqual(ai);
    expect(d.ai_original).not.toBe(ai);
    expect(d.item_source).toBe('ai');
    expect(d.scale).toBe(1);
    expect(d.kcal).toBe(149);
    expect(d.base).toEqual({ kcal: 149, protein_g: 13.1, carbs_g: 1.6, fat_g: 10.3, grams: 100 });
  });

  it('derives scale from grams vs the ai original when reading a row', () => {
    const row: MealItemRow = {
      id: 'i1',
      meal_id: 'm1',
      name: 'Scrambled eggs',
      portion_desc: '2 large eggs',
      grams: 150,
      kcal: 224,
      protein_g: 19.7,
      carbs_g: 2.4,
      fat_g: 15.5,
      confidence: 'high',
      item_source: 'ai',
      barcode: null,
      ai_original: ai,
      position: 0,
    };
    const d = draftFromRow(row);
    expect(d.local_id).toBe('i1');
    expect(d.scale).toBe(1.5);
    // The AI estimate is the base, so 1× goes back to it and the chips line up with scale.
    expect(d.base).toEqual({ kcal: 149, protein_g: 13.1, carbs_g: 1.6, fat_g: 10.3, grams: 100 });
    expect(scaleItem(d, 1).kcal).toBe(149);
    const plain = draftFromRow({ ...row, ai_original: null });
    expect(plain.scale).toBe(1);
    expect(plain.base).toEqual({
      kcal: 224,
      protein_g: 19.7,
      carbs_g: 2.4,
      fat_g: 15.5,
      grams: 150,
    });
  });
});

describe('lowerFirst and splitAside', () => {
  it('drops the first capital and protects only a leading brand token', () => {
    expect(lowerFirst('Grilled chicken thigh')).toBe('grilled chicken thigh');
    expect(lowerFirst('Pret Chicken & Avocado Sandwich')).toBe('Pret chicken & avocado sandwich');
    expect(lowerFirst("McVitie's")).toBe("McVitie's");
    expect(lowerFirst("McVitie's Digestives")).toBe("McVitie's digestives");
    expect(lowerFirst('M&S Chicken Salad')).toBe('M&S chicken salad');
    expect(lowerFirst('Alpro Oat Drink')).toBe('Alpro oat drink');
    expect(lowerFirst('Flat white')).toBe('flat white');
    expect(lowerFirst('')).toBe('');
  });

  it('moves a trailing parenthetical into an aside', () => {
    expect(splitAside('Olive oil (hidden)')).toEqual({ name: 'olive oil', aside: 'hidden' });
    expect(splitAside('Basmati rice')).toEqual({ name: 'basmati rice', aside: null });
    expect(splitAside('Rice ()')).toEqual({ name: 'rice', aside: null });
  });

  it('names items in the journal case where they are made', () => {
    expect(oilQuickAdd('oil', 'tsp').name).toBe('olive oil');
    expect(oilQuickAdd('butter', 'tbsp').name).toBe('butter');
    expect(
      manualItem('Flat white', { kcal: 170, protein_g: 9, carbs_g: 13, fat_g: 9 }, 250).name,
    ).toBe('flat white');
    expect(
      manualItem('Alpro Oat Drink', { kcal: 46, protein_g: 0.3, carbs_g: 7, fat_g: 1.5 }, 100).name,
    ).toBe('Alpro oat drink');
    const d = aiItemToDraft(ai, 0);
    expect(d.name).toBe('scrambled eggs');
    expect(d.portion_desc).toBe('2 large eggs');
    expect(d.ai_original?.name).toBe('Scrambled eggs');
    const hidden = aiItemToDraft({ ...ai, name: 'Olive oil (hidden)', portion_desc: '1 tsp' }, 1);
    expect(hidden.name).toBe('olive oil');
    expect(hidden.portion_desc).toBe('1 tsp, hidden');
    const bare = aiItemToDraft({ ...ai, name: 'Olive oil (hidden)', portion_desc: '' }, 2);
    expect(bare.portion_desc).toBe('hidden');
  });
});

describe('newLocalId', () => {
  it('is unique', () => {
    const ids = new Set(Array.from({ length: 500 }, () => newLocalId()));
    expect(ids.size).toBe(500);
  });
});

describe('the meal multiplier', () => {
  it('multiplies grams and macros and says so in the portion', () => {
    const three = timesItem(draft(), 3);
    expect(three.grams).toBe(300);
    expect(three.kcal).toBe(447);
    expect(three.protein_g).toBe(39.3);
    expect(three.portion_desc).toBe('3 × 2 large eggs');
    expect(three.scale).toBe(3);
    expect(three.ai_original).toEqual(ai);
  });

  it('leaves an item as it is at one', () => {
    const one = draft();
    expect(timesItem(one, 1)).toBe(one);
  });

  it('multiplies on top of an item’s own portion', () => {
    const half = scaleItem(draft(), 0.5);
    const three = timesItem(half, 3);
    expect(three.grams).toBe(150);
    expect(three.scale).toBe(1.5);
  });

  it('counts an item with no grams or portion', () => {
    const bare: DraftItem = { ...draft(), grams: null, portion_desc: null, base: undefined };
    const two = timesItem(bare, 2);
    expect(two.grams).toBeNull();
    expect(two.kcal).toBe(298);
    expect(two.portion_desc).toBe('2 ×');
  });

  it('reads a typed count', () => {
    expect(parseTimes('3')).toBe(3);
    expect(parseTimes(' 1.5 ')).toBe(1.5);
    expect(parseTimes('1,5')).toBe(1.5);
    expect(parseTimes('.5')).toBe(0.5);
    expect(parseTimes('')).toBeNull();
    expect(parseTimes('0')).toBeNull();
    expect(parseTimes('21')).toBeNull();
    expect(parseTimes('two')).toBeNull();
    expect(parseTimes('1.')).toBeNull();
  });
});
