/**
 * Portion and macro maths for draft items. Pure: no React, no IO.
 * kcal is always an integer; grams and macro grams are kept to one decimal.
 */
import type { AiItem, Confidence, DraftItem, ItemSource, Macros, MealItemRow } from './types';
import { EMPTY_MACROS } from './types';

export const round1 = (n: number) => Math.round(n * 10) / 10;

const roundMacros = (m: Macros): Macros => ({
  kcal: Math.round(m.kcal),
  protein_g: round1(m.protein_g),
  carbs_g: round1(m.carbs_g),
  fat_g: round1(m.fat_g),
});

const mulMacros = (m: Macros, factor: number): Macros =>
  roundMacros({
    kcal: m.kcal * factor,
    protein_g: m.protein_g * factor,
    carbs_g: m.carbs_g * factor,
    fat_g: m.fat_g * factor,
  });

let counter = 0;

/** A unique id for a draft item that lives only in memory until confirm. */
export const newLocalId = (): string => {
  counter += 1;
  return `local-${Date.now().toString(36)}-${counter.toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
};

/** Scale grams and macros from the item's current values. `scale` compounds. */
export const scaleItem = (item: DraftItem, factor: number): DraftItem => {
  const macros = mulMacros(item, factor);
  return {
    ...item,
    ...macros,
    grams: item.grams == null ? null : round1(item.grams * factor),
    scale: item.scale * factor,
  };
};

/**
 * Set an absolute gram weight, rescaling macros proportionally. When the
 * current grams are missing or 0 we fall back to the AI's per-gram values;
 * with nothing to scale from, macros are left as they are.
 */
export const setGrams = (item: DraftItem, grams: number): DraftItem => {
  const target = Math.max(0, grams);
  const base =
    item.grams && item.grams > 0
      ? { grams: item.grams, macros: item as Macros }
      : item.ai_original && item.ai_original.grams > 0
        ? { grams: item.ai_original.grams, macros: item.ai_original as Macros }
        : null;
  if (!base) return { ...item, grams: round1(target) };
  const factor = target / base.grams;
  const scale =
    item.ai_original && item.ai_original.grams > 0
      ? round1(target / item.ai_original.grams)
      : round1(item.scale * factor);
  return { ...item, ...mulMacros(base.macros, factor), grams: round1(target), scale };
};

export const sumMacros = (items: readonly Macros[]): Macros =>
  roundMacros(
    items.reduce<Macros>(
      (acc, m) => ({
        kcal: acc.kcal + m.kcal,
        protein_g: acc.protein_g + m.protein_g,
        carbs_g: acc.carbs_g + m.carbs_g,
        fat_g: acc.fat_g + m.fat_g,
      }),
      EMPTY_MACROS,
    ),
  );

export const fromPer100g = (per100g: Macros, grams: number): Macros =>
  mulMacros(per100g, grams / 100);

type QuickAdd = { name: string; grams: number; kcal: number; fat_g: number };

const QUICK_ADDS: Record<'oil' | 'butter', Record<'tsp' | 'tbsp', QuickAdd>> = {
  oil: {
    tsp: { name: 'Olive oil', grams: 4.5, kcal: 40, fat_g: 4.5 },
    tbsp: { name: 'Olive oil', grams: 13.5, kcal: 120, fat_g: 13.5 },
  },
  butter: {
    tsp: { name: 'Butter', grams: 4.7, kcal: 34, fat_g: 3.8 },
    tbsp: { name: 'Butter', grams: 14, kcal: 102, fat_g: 11.5 },
  },
};

/** The "add a splash of oil / knob of butter" chip, as a manual medium-confidence item. */
export const oilQuickAdd = (kind: 'oil' | 'butter', amount: 'tsp' | 'tbsp'): DraftItem => {
  const q = QUICK_ADDS[kind][amount];
  return {
    local_id: newLocalId(),
    name: q.name,
    portion_desc: `1 ${amount}`,
    grams: q.grams,
    kcal: q.kcal,
    protein_g: 0,
    carbs_g: 0,
    fat_g: q.fat_g,
    confidence: 'medium',
    item_source: 'manual',
    barcode: null,
    ai_original: null,
    scale: 1,
  };
};

/** Turn an AI estimate into an editable draft, keeping the untouched original. */
export const aiItemToDraft = (ai: AiItem, position: number): DraftItem => ({
  local_id: `${newLocalId()}-${position}`,
  name: ai.name,
  portion_desc: ai.portion_desc,
  grams: ai.grams,
  kcal: Math.round(ai.kcal),
  protein_g: round1(ai.protein_g),
  carbs_g: round1(ai.carbs_g),
  fat_g: round1(ai.fat_g),
  confidence: ai.confidence,
  item_source: 'ai',
  barcode: null,
  ai_original: { ...ai },
  scale: 1,
});

/** A saved row back into a draft for editing. The row id becomes the local id. */
export const draftFromRow = (row: MealItemRow): DraftItem => ({
  local_id: row.id,
  name: row.name,
  portion_desc: row.portion_desc,
  grams: row.grams,
  kcal: row.kcal,
  protein_g: row.protein_g,
  carbs_g: row.carbs_g,
  fat_g: row.fat_g,
  confidence: row.confidence,
  item_source: row.item_source,
  barcode: row.barcode,
  ai_original: row.ai_original,
  scale:
    row.ai_original && row.ai_original.grams > 0 && row.grams != null
      ? round1(row.grams / row.ai_original.grams)
      : 1,
});

/** A blank manual item for the "add something" row. */
export const manualItem = (
  name: string,
  macros: Macros,
  grams: number | null,
  opts: { item_source?: ItemSource; barcode?: string | null; confidence?: Confidence } = {},
): DraftItem => ({
  local_id: newLocalId(),
  name,
  portion_desc: null,
  grams,
  ...roundMacros(macros),
  confidence: opts.confidence ?? 'high',
  item_source: opts.item_source ?? 'manual',
  barcode: opts.barcode ?? null,
  ai_original: null,
  scale: 1,
});
