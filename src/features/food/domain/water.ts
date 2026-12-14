/**
 * Water: a day's total in millilitres, moved one glass at a time. Pure, no IO.
 * There is no target; the page states the figure and nothing else.
 */

/** One tap. */
export const GLASS_ML = 250;
/** The table's upper bound (a guard against a stuck finger, not advice). */
export const MAX_WATER_ML = 20000;

/** day (YYYY-MM-DD) → millilitres. A day with no entry is zero. */
export type WaterByDay = Readonly<Record<string, number>>;

/** The total after adding `deltaMl` (negative to take a glass back), kept within bounds. */
export const nextWater = (currentMl: number, deltaMl: number): number =>
  Math.min(MAX_WATER_ML, Math.max(0, Math.round(currentMl + deltaMl)));

/** "750 ml" below a litre, "1.25 l" from there on; trailing zeros dropped. */
export const fmtWater = (ml: number): string =>
  ml < 1000 ? `${Math.round(ml)} ml` : `${Number((ml / 1000).toFixed(2))} l`;
