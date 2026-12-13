/**
 * Day and week rollups over confirmed meals. Pure; drafts never count.
 */
import { dayRange, localDayOf } from './day';
import { lowerFirst, splitAside, sumMacros } from './nutrition';
import type { AiItem, DaySummary, Macros, Meal, MealItemRow, WeekSummary } from './types';
import { EMPTY_MACROS } from './types';

export const mealMacros = (meal: Pick<Meal, 'items'>): Macros => sumMacros(meal.items);

export const mealKcal = (meal: Pick<Meal, 'items'>): number => mealMacros(meal).kcal;

export { lowerFirst } from './nutrition';

/** Item names in position order, in the journal's case, blanks dropped. */
const itemNames = (meal: Pick<Meal, 'items'>): string[] =>
  [...meal.items]
    .sort((a, b) => a.position - b.position)
    .map((i) => lowerFirst(i.name.trim()))
    .filter((n) => n.length > 0);

/** "eggs, sourdough + 1 more": the first two item names, then a count. The editor's title. */
export const mealTitle = (meal: Pick<Meal, 'items' | 'note'>): string => {
  const names = itemNames(meal);
  if (names.length === 0) return meal.note?.trim() || 'meal';
  const [first, second, ...rest] = names;
  const lead = second ? `${first}, ${second}` : first;
  return rest.length > 0 ? `${lead} + ${rest.length} more` : lead;
};

/** A space that never breaks a line. */
const NBSP = ' ';

/**
 * "porridge oats + 1 more": the first item name, then a count. The diary form, for the
 * `DiaryRow` (Today, a past day, re-log); two lines at most. The count is held together
 * with non-breaking spaces, so a long title wraps as "porridge oats / + 2 more" and
 * never orphans "more".
 */
export const mealTitleShort = (meal: Pick<Meal, 'items' | 'note'>): string => {
  const names = itemNames(meal);
  if (names.length === 0) return meal.note?.trim() || 'meal';
  const [first, ...rest] = names;
  return rest.length > 0 ? `${first} +${NBSP}${rest.length}${NBSP}more` : first;
};

const emptyDay = (day: string): DaySummary => ({ ...EMPTY_MACROS, day, meal_count: 0 });

/**
 * The local day a meal belongs to: computed in the zone it was eaten in, so a
 * London 23:30 dinner stays on its London day when the phone is in Toronto.
 * `fallbackTz` covers meals that carry no zone.
 */
export const mealDay = (
  meal: Pick<Meal, 'eaten_at'> & Partial<Pick<Meal, 'eaten_tz'>>,
  fallbackTz: string,
): string => localDayOf(meal.eaten_at, meal.eaten_tz || fallbackTz);

/** Totals for one local day from confirmed meals only. `tz` is the fallback for meals without eaten_tz. */
export const daySummary = (meals: readonly Meal[], day: string, tz: string): DaySummary => {
  const onDay = meals.filter((m) => m.status === 'confirmed' && mealDay(m, tz) === day);
  const totals = sumMacros(onDay.flatMap((m) => m.items));
  return { ...totals, day, meal_count: onDay.length };
};

const divide = (m: Macros, n: number): Macros =>
  n === 0
    ? { ...EMPTY_MACROS }
    : {
        kcal: Math.round(m.kcal / n),
        protein_g: Math.round((m.protein_g / n) * 10) / 10,
        carbs_g: Math.round((m.carbs_g / n) * 10) / 10,
        fat_g: Math.round((m.fat_g / n) * 10) / 10,
      };

/** Fractions of energy from each macro (4/4/9 kcal per gram), summing to 1 or all 0. */
export const macroSplit = (m: Macros): WeekSummary['split'] => {
  const p = m.protein_g * 4;
  const c = m.carbs_g * 4;
  const f = m.fat_g * 9;
  const total = p + c + f;
  if (total <= 0) return { protein: 0, carbs: 0, fat: 0 };
  return { protein: p / total, carbs: c / total, fat: f / total };
};

/** The 7 days ending at `endDay`, zero-filled, with an average over logged days only. */
export const weekSummary = (meals: readonly Meal[], endDay: string, tz: string): WeekSummary => {
  const confirmed = meals.filter((m) => m.status === 'confirmed');
  const days = dayRange(endDay, 7).map((day) =>
    confirmed.length === 0 ? emptyDay(day) : daySummary(confirmed, day, tz),
  );
  const logged = days.filter((d) => d.meal_count > 0);
  const average = divide(sumMacros(logged), logged.length);
  return { days, average, loggedDays: logged.length, split: macroSplit(average) };
};

/** Names match when they differ only in case or a parenthetical the draft moved to the portion line. */
const sameName = (a: string, b: string): boolean =>
  splitAside(a).name.toLowerCase() === splitAside(b).name.toLowerCase();

export type CorrectionStats = {
  /** Share (0..1) of AI items whose kcal or name the user changed. */
  editedShare: number;
  /** Mean |kcal - ai_original.kcal| over all AI items. */
  meanAbsKcalCorrection: number;
  /** AI items considered. */
  n: number;
};

/**
 * How often the AI estimate was corrected, for the debug page. Only items with
 * an `ai_original` count; `since` is an ISO instant compared with the meal's
 * eaten_at when meals are supplied, else all items are used.
 */
export const correctionStats = (
  items: readonly MealItemRow[],
  since: string,
  meals?: readonly Pick<Meal, 'id' | 'eaten_at'>[],
): CorrectionStats => {
  const sinceMs = Date.parse(since);
  const eatenAt = new Map((meals ?? []).map((m) => [m.id, Date.parse(m.eaten_at)]));
  const ai: { item: MealItemRow; orig: AiItem }[] = [];
  for (const item of items) {
    if (!item.ai_original) continue;
    const t = eatenAt.get(item.meal_id);
    if (t == null || Number.isNaN(sinceMs) || t >= sinceMs)
      ai.push({ item, orig: item.ai_original });
  }
  if (ai.length === 0) return { editedShare: 0, meanAbsKcalCorrection: 0, n: 0 };
  let edited = 0;
  let absSum = 0;
  for (const { item, orig } of ai) {
    const diff = Math.abs(item.kcal - orig.kcal);
    absSum += diff;
    if (diff >= 1 || sameName(item.name, orig.name) === false) edited += 1;
  }
  return {
    editedShare: edited / ai.length,
    meanAbsKcalCorrection: Math.round((absSum / ai.length) * 10) / 10,
    n: ai.length,
  };
};

/** One cell of the days page: a local day and whether anything was written on it. */
export type GardenDay = { day: string; written: boolean };

/** How many days the days page shows: five rows of seven, ending today. */
export const GARDEN_DAYS = 35;

/**
 * The last `n` local days ending at `endDay`, oldest first, each marked written when it
 * has at least one confirmed meal. Nothing is counted or scored: a day is written or not.
 */
export const daysGarden = (
  meals: readonly Meal[],
  endDay: string,
  tz: string,
  n: number = GARDEN_DAYS,
): GardenDay[] => {
  const written = new Set(meals.filter((m) => m.status === 'confirmed').map((m) => mealDay(m, tz)));
  return dayRange(endDay, n).map((day) => ({ day, written: written.has(day) }));
};
