import { describe, expect, it } from '@jest/globals';

import {
  aiItemToDraft,
  draftFromRow,
  fromPer100g,
  newLocalId,
  oilQuickAdd,
  scaleItem,
  setGrams,
  sumMacros,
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
  it('scales grams and macros from the current values and compounds scale', () => {
    const half = scaleItem(draft(), 0.5);
    expect(half.grams).toBe(50);
    expect(half.kcal).toBe(75); // 74.5 rounds to 75
    expect(half.protein_g).toBe(6.6);
    expect(half.carbs_g).toBe(0.8);
    expect(half.fat_g).toBe(5.2);
    expect(half.scale).toBe(0.5);
    const back = scaleItem(half, 2);
    expect(back.scale).toBe(1);
    expect(back.grams).toBe(100);
    expect(back.kcal).toBe(150); // rounding is from the current (rounded) values
  });

  it('leaves null grams alone and keeps ai_original untouched', () => {
    const noGrams = { ...draft(), grams: null };
    const out = scaleItem(noGrams, 1.5);
    expect(out.grams).toBeNull();
    expect(out.kcal).toBe(224);
    expect(out.ai_original).toEqual(ai);
  });
});

describe('setGrams', () => {
  it('rescales macros proportionally from the current grams', () => {
    const out = setGrams(draft(), 150);
    expect(out.grams).toBe(150);
    expect(out.kcal).toBe(224);
    expect(out.protein_g).toBe(19.7);
    expect(out.scale).toBe(1.5);
  });

  it('falls back to the AI per-gram values when grams are missing or 0', () => {
    const zero = { ...draft(), grams: 0, kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0 };
    const out = setGrams(zero, 50);
    expect(out.kcal).toBe(75);
    expect(out.fat_g).toBe(5.2);
    expect(out.scale).toBe(0.5);
  });

  it('leaves macros as they are when there is nothing to scale from', () => {
    const manual = oilQuickAdd('oil', 'tsp');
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
  });
});

describe('aiItemToDraft and draftFromRow', () => {
  it('keeps the ai original and starts at scale 1', () => {
    const d = aiItemToDraft(ai, 2);
    expect(d.ai_original).toEqual(ai);
    expect(d.ai_original).not.toBe(ai);
    expect(d.item_source).toBe('ai');
    expect(d.scale).toBe(1);
    expect(d.kcal).toBe(149);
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
    expect(draftFromRow({ ...row, ai_original: null }).scale).toBe(1);
  });
});

describe('newLocalId', () => {
  it('is unique', () => {
    const ids = new Set(Array.from({ length: 500 }, () => newLocalId()));
    expect(ids.size).toBe(500);
  });
});
