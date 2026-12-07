/**
 * Timezone-aware calendar helpers built on Intl only. A meal belongs to the
 * local day where it was eaten, so every conversion takes an IANA zone.
 * Day strings are `YYYY-MM-DD`; instants are ISO strings.
 */
import type { MealType } from './types';

const DAY_MS = 86_400_000;
const pad = (n: number) => String(n).padStart(2, '0');

type Parts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

const partsCache = new Map<string, Intl.DateTimeFormat>();
const partsFormatter = (tz: string) => {
  let f = partsCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    partsCache.set(tz, f);
  }
  return f;
};

/** Wall-clock parts of an instant in `tz`. */
export const wallClock = (ms: number, tz: string): Parts => {
  const out: Parts = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0 };
  for (const p of partsFormatter(tz).formatToParts(new Date(ms))) {
    if (p.type in out) out[p.type as keyof Parts] = Number(p.value);
  }
  // Some engines report midnight as hour 24 even with h23.
  if (out.hour === 24) out.hour = 0;
  return out;
};

const wallClockAsUtcMs = (p: Parts) =>
  Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);

/** Offset of `tz` from UTC at `ms`, in milliseconds (positive east of Greenwich). */
export const tzOffsetMs = (ms: number, tz: string): number =>
  wallClockAsUtcMs(wallClock(ms, tz)) - Math.floor(ms / 1000) * 1000;

const parseIso = (iso: string): number => {
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) throw new Error(`Not a date: ${iso}`);
  return ms;
};

const dayToUtcMs = (day: string): number => {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

const utcMsToDay = (ms: number): string => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};

/** The calendar day (`YYYY-MM-DD`) that `iso` falls on in `tz`. */
export const localDayOf = (iso: string, tz: string): string => {
  const p = wallClock(parseIso(iso), tz);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
};

/** The instant local midnight starts on `day` in `tz`, as ISO. DST-safe. */
export const startOfDayIso = (day: string, tz: string): string => {
  const wall = dayToUtcMs(day);
  // First guess assumes the offset in force at that wall time read as UTC, then
  // correct once for a DST change between the guess and the real instant.
  let guess = wall - tzOffsetMs(wall, tz);
  const offset = tzOffsetMs(guess, tz);
  if (guess + offset !== wall) guess = wall - offset;
  // If midnight itself was skipped (a spring-forward at 00:00), take the first
  // instant that is on the right day.
  if (localDayOf(new Date(guess).toISOString(), tz) !== day) {
    guess = wall - tzOffsetMs(guess + 3 * 3_600_000, tz);
  }
  return new Date(guess).toISOString();
};

/** `day` shifted by `n` calendar days (negative allowed). */
export const addDays = (day: string, n: number): string => utcMsToDay(dayToUtcMs(day) + n * DAY_MS);

/** `n` consecutive days ending at `endDay` inclusive, oldest first. */
export const dayRange = (endDay: string, n: number): string[] => {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i -= 1) out.push(addDays(endDay, -i));
  return out;
};

/** A sensible default meal type for the local time of day. */
export const guessMealType = (iso: string, tz: string): MealType => {
  const p = wallClock(parseIso(iso), tz);
  const minutes = p.hour * 60 + p.minute;
  if (minutes >= 5 * 60 && minutes < 10 * 60 + 30) return 'breakfast';
  if (minutes >= 10 * 60 + 30 && minutes < 14 * 60 + 30) return 'lunch';
  if (minutes >= 17 * 60 && minutes < 21 * 60 + 30) return 'dinner';
  return 'snack';
};

/** "8:40 am" style, lowercase, no leading zero. */
export const formatTime = (iso: string, tz: string): string => {
  const p = wallClock(parseIso(iso), tz);
  const hour12 = p.hour % 12 === 0 ? 12 : p.hour % 12;
  return `${hour12}:${pad(p.minute)} ${p.hour < 12 ? 'am' : 'pm'}`;
};

const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** "today", "yesterday", else "wed 3 dec". */
export const formatDayLabel = (day: string, today: string): string => {
  if (day === today) return 'today';
  if (day === addDays(today, -1)) return 'yesterday';
  const d = new Date(dayToUtcMs(day));
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};

/** The device's IANA zone. Call outside render (React Compiler memoises render-time work). */
export const deviceTimeZone = (): string =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
