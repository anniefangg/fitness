/**
 * The year garden: one cell per day of the year. A day with something written grows a
 * plant; a day with nothing, or a day still to come, stays a dot. Nothing is counted
 * against anything: a day is written or it is not. Pure, no React or IO.
 */
import { addDays } from './day';
import { mealDay } from './summary';
import type { Meal } from './types';

export type YearDay = {
  day: string;
  written: boolean;
  /** After today: always a dot, and not a door to anything. */
  future: boolean;
};

/** Every local day of `year`, in order. */
export const yearDays = (year: number): string[] => {
  const days: string[] = [];
  const next = `${year + 1}-01-01`;
  for (let day = `${year}-01-01`; day < next; day = addDays(day, 1)) days.push(day);
  return days;
};

/** The year a YYYY-MM-DD day is in. */
export const yearOf = (day: string): number => Number(day.slice(0, 4));

/**
 * The garden for `year`. Inside the window the journal has loaded (`loadedFrom` to today)
 * the meals in memory decide, so a meal confirmed or deleted a moment ago shows at once;
 * before it, the server's list of written days decides.
 */
export const yearGarden = (
  year: number,
  today: string,
  serverDays: readonly string[],
  meals: readonly Meal[],
  tz: string,
  loadedFrom: string,
): YearDay[] => {
  const fromServer = new Set(serverDays);
  const inMemory = new Set(
    meals.filter((m) => m.status === 'confirmed').map((m) => mealDay(m, tz)),
  );
  return yearDays(year).map((day) => {
    const future = day > today;
    const written = !future && (day >= loadedFrom ? inMemory.has(day) : fromServer.has(day));
    return { day, written, future };
  });
};

/**
 * A stable, well-scattered number from a day string: which plant it grows and how its
 * dot sits. Neighbouring days get unrelated numbers, so the garden shows no stripes.
 */
export const daySeed = (day: string): number => {
  let h = 2166136261;
  for (let i = 0; i < day.length; i += 1) h = Math.imul(h ^ day.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822519);
  h ^= h >>> 13;
  return h >>> 0;
};

/** Which of `count` plants a day grows. The same day always grows the same plant. */
export const plantFor = (day: string, count: number): number => daySeed(day) % count;

/** The cell a touch at (x, y) lands in, or null outside the grid. */
export const cellAt = (
  x: number,
  y: number,
  cell: number,
  columns: number,
  total: number,
): number | null => {
  if (cell <= 0 || x < 0 || y < 0) return null;
  const col = Math.floor(x / cell);
  const row = Math.floor(y / cell);
  if (col >= columns) return null;
  const index = row * columns + col;
  return index < total ? index : null;
};

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

/** The last `n` days of the garden up to and including today (fewer early in January). */
export const recentDays = (garden: readonly YearDay[], today: string, n: number): YearDay[] => {
  const upToToday = garden.filter((d) => d.day <= today);
  return upToToday.slice(Math.max(0, upToToday.length - n));
};

/** The words a widget shows for a day: "sunday" and "13.12" (day.month). */
export const widgetDayLabels = (day: string): { weekday: string; date: string } => {
  const [y, m, d] = day.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return { weekday, date: `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}` };
};

/** "1 day written", "213 days written". A count of days with something in them, nothing more. */
export const writtenLabel = (count: number): string =>
  `${count} ${count === 1 ? 'day' : 'days'} written`;
