/**
 * Portion and macro maths for draft items. Pure: no React, no IO.
 * kcal is always an integer; grams and macro grams are kept to one decimal.
 */
import type { AiItem, Confidence, DraftItem, ItemSource, Macros, MealItemRow } from './types';
import { EMPTY_MACROS } from './types';

export const round1 = (n: number) => Math.round(n * 10) / 10;

/** A word that is written with its own capitals: "McVitie's", "M&S", "iPhone". */
const brandWord = (word: string) => /[A-Z]/.test(word.slice(1));

/**
 * The journal speaks in lowercase, so an item name drops its capital: "Grilled chicken" →
 * "grilled chicken". A name with a capital *after* its first letter carries a brand, and
 * only the brand is protected: the leading token keeps its case and the rest is written
 * as a person would ("Pret Chicken & Avocado Sandwich" → "Pret chicken & avocado
 * sandwich"); a later word with its own internal capital ("McVitie's") also keeps it.
 */
export const lowerFirst = (name: string): string => {
  if (!/[A-Z]/.test(name.slice(1))) return name.charAt(0).toLowerCase() + name.slice(1);
  const [lead, ...rest] = name.split(' ');
  return [lead, ...rest.map((w) => (brandWord(w) ? w : w.toLowerCase()))].join(' ');
};

/**
 * Split a trailing parenthetical off a name: "Olive oil (hidden)" → { name: "olive oil",
 * aside: "hidden" }. The name is lowercased with `lowerFirst`; the aside is kept for the
 * portion line, where a hedge like "hidden" or "estimated" belongs.
 */
export const splitAside = (raw: string): { name: string; aside: string | null } => {
  const m = /^(.*?)\s*\(([^()]*)\)\s*$/.exec(raw.trim());
  const name = lowerFirst((m ? m[1] : raw).trim());
  const aside = m ? m[2].trim() : '';
  return { name, aside: aside.length > 0 ? aside : null };
};

/** "2 large eggs" + "hidden" → "2 large eggs, hidden"; either side may be missing. */
const joinPortion = (portion: string | null, aside: string | null): string | null =>
  portion && aside ? `${portion}, ${aside}` : portion || aside || null;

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

type Base = NonNullable<DraftItem['base']>;

const baseFrom = (m: Macros & { grams: number | null }): Base => ({
  kcal: m.kcal,
  protein_g: m.protein_g,
  carbs_g: m.carbs_g,
  fat_g: m.fat_g,
  grams: m.grams,
});

/** The portion an item scales from: its frozen base, else the item itself (frozen from now on). */
const baseOf = (item: DraftItem): Base => item.base ?? baseFrom(item);

/**
 * Scale grams and macros to `factor` times the item's base. Absolute, not
 * compounding: ½ then 2× lands back on the base numbers, and `scale` is `factor`.
 */
export const scaleItem = (item: DraftItem, factor: number): DraftItem => {
  const base = baseOf(item);
  return {
    ...item,
    ...mulMacros(base, factor),
    grams: base.grams == null ? null : round1(base.grams * factor),
    scale: factor,
    base,
  };
};

/**
 * Set an absolute gram weight, rescaling macros proportionally from the base.
 * A base without grams falls back to the item's current grams, then the AI's
 * per-gram values; with nothing to scale from, macros are left as they are.
 */
export const setGrams = (item: DraftItem, grams: number): DraftItem => {
  const target = Math.max(0, grams);
  const frozen = baseOf(item);
  const from: Base | null =
    frozen.grams && frozen.grams > 0
      ? frozen
      : item.grams && item.grams > 0
        ? baseFrom(item)
        : item.ai_original && item.ai_original.grams > 0
          ? baseFrom(item.ai_original)
          : null;
  if (!from) return { ...item, grams: round1(target), base: frozen };
  const factor = target / (from.grams as number);
  return {
    ...item,
    ...mulMacros(from, factor),
    grams: round1(target),
    scale: round1(factor),
    base: from,
  };
};

/** The most times one meal can be counted: enough for a tray of anything, not a typo's worth. */
export const MAX_TIMES = 20;

/**
 * "3", "1.5" or "1,5" → how many of the meal were eaten. Null for anything that is not a
 * number above zero and at most `MAX_TIMES`. Kept to two decimals.
 */
export const parseTimes = (text: string): number | null => {
  const cleaned = text.trim().replace(',', '.');
  if (!/^\d*\.?\d+$/.test(cleaned)) return null;
  const n = Math.round(Number(cleaned) * 100) / 100;
  return n > 0 && n <= MAX_TIMES ? n : null;
};

/** 3 → "3", 1.5 → "1.5": the count as it is written beside the × sign. */
export const fmtTimes = (times: number): string => String(Math.round(times * 100) / 100);

/**
 * One item of a meal that was eaten `times` over (three tacos, one photographed): grams
 * and macros are multiplied and the portion says so ("3 × 1 medium taco"). The base the
 * item scales from stays the single portion, so `scale` carries the multiple.
 */
export const timesItem = (item: DraftItem, times: number): DraftItem => {
  if (times === 1) return item;
  const label = `${fmtTimes(times)} ×`;
  return {
    ...item,
    ...mulMacros(item, times),
    grams: item.grams == null ? null : round1(item.grams * times),
    portion_desc: item.portion_desc ? `${label} ${item.portion_desc}` : label,
    scale: Math.round(item.scale * times * 100) / 100,
  };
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
  const macros: Macros = { kcal: q.kcal, protein_g: 0, carbs_g: 0, fat_g: q.fat_g };
  return {
    local_id: newLocalId(),
    name: lowerFirst(q.name),
    portion_desc: `1 ${amount}`,
    grams: q.grams,
    ...macros,
    confidence: 'medium',
    item_source: 'manual',
    barcode: null,
    ai_original: null,
    scale: 1,
    base: { ...macros, grams: q.grams },
  };
};

/**
 * Turn an AI estimate into an editable draft, keeping the untouched original as the base.
 * The name is written in the journal's case ("Grilled chicken thigh" → "grilled chicken
 * thigh") and a parenthetical like "(hidden)" moves into the portion line.
 */
export const aiItemToDraft = (ai: AiItem, position: number): DraftItem => {
  const macros = roundMacros(ai);
  const { name, aside } = splitAside(ai.name);
  return {
    local_id: `${newLocalId()}-${position}`,
    name,
    portion_desc: joinPortion(ai.portion_desc, aside),
    grams: ai.grams,
    ...macros,
    confidence: ai.confidence,
    item_source: 'ai',
    barcode: null,
    ai_original: { ...ai },
    scale: 1,
    base: { ...macros, grams: ai.grams },
  };
};

/**
 * A saved row back into a draft for editing. The row id becomes the local id.
 * An AI item keeps the AI estimate as its base (so the chips show the portion
 * it was saved at); anything else scales from the row as loaded.
 */
export const draftFromRow = (row: MealItemRow): DraftItem => {
  const ai = row.ai_original && row.ai_original.grams > 0 ? row.ai_original : null;
  return {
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
    scale: ai && row.grams != null ? round1(row.grams / ai.grams) : 1,
    base: ai ? { ...roundMacros(ai), grams: ai.grams } : baseFrom(row),
  };
};

/** A manual item (the "add something" row, a barcode product), named in the journal's case. */
export const manualItem = (
  name: string,
  macros: Macros,
  grams: number | null,
  opts: { item_source?: ItemSource; barcode?: string | null; confidence?: Confidence } = {},
): DraftItem => ({
  local_id: newLocalId(),
  name: lowerFirst(name.trim()),
  portion_desc: null,
  grams,
  ...roundMacros(macros),
  confidence: opts.confidence ?? 'high',
  item_source: opts.item_source ?? 'manual',
  barcode: opts.barcode ?? null,
  ai_original: null,
  scale: 1,
  base: { ...roundMacros(macros), grams },
});
