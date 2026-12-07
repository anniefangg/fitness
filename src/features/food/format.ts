/**
 * Number and date words for the food journal. One formatter per kind of thing, so
 * "1,443", "150 g" and "62 / 120 g" look the same on every page.
 */
import type { Macros } from './domain/types';

const int = (n: number) => Math.round(Number.isFinite(n) ? n : 0).toLocaleString('en-GB');

/** "1,443": thousands separator, no unit. The unit is said once per screen, in a caption. */
export const fmtKcal = (n: number): string => int(n);

/** "150 g" with a thin space before the unit. */
export const fmtG = (n: number): string => `${int(n)} g`;

/** "62 / 120 g": eaten over target, the unit once at the end. */
export const fmtPair = (a: number, b: number, unit: 'g' | 'kcal'): string =>
  `${int(a)} / ${int(b)} ${unit}`;

/** "p 46 · c 0 · f 5": the muted macro line under an item or a total. One colour, mono. */
export const fmtMacros = (m: Macros): string =>
  `p ${int(m.protein_g)} · c ${int(m.carbs_g)} · f ${int(m.fat_g)}`;

/** "23%". */
export const fmtPct = (f: number): string => `${Math.round((Number.isFinite(f) ? f : 0) * 100)}%`;

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

/** Small counts as words: "five days written". Past ten, digits. */
export const fmtCount = (n: number, noun: string, plural = `${noun}s`): string => {
  const k = Math.max(0, Math.round(n));
  const word = k < WORDS.length ? WORDS[k] : String(k);
  return `${word} ${k === 1 ? noun : plural}`;
};

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
];

const parts = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return { weekday: date.getUTCDay(), date: d, month: m - 1 };
};

/** "monday 7 december": the eyebrow of a day's page. */
export const fmtLongDate = (day: string): string => {
  const p = parts(day);
  return `${WEEKDAYS[p.weekday]} ${p.date} ${MONTHS[p.month]}`;
};

/** "mon 7 dec": a row in a list of days. */
export const fmtShortDate = (day: string): string => {
  const p = parts(day);
  return `${WEEKDAYS[p.weekday].slice(0, 3)} ${p.date} ${MONTHS[p.month].slice(0, 3)}`;
};

/** "1–7 december", or "28 november – 4 december" across a month edge. */
export const fmtSpan = (firstDay: string, lastDay: string): string => {
  const a = parts(firstDay);
  const b = parts(lastDay);
  if (a.month === b.month) return `${a.date}–${b.date} ${MONTHS[b.month]}`;
  return `${a.date} ${MONTHS[a.month]} – ${b.date} ${MONTHS[b.month]}`;
};

/** "chicago" from "America/Chicago"; "utc" when there is no city. */
export const fmtZoneCity = (tz: string): string => {
  const city = tz.split('/').pop() ?? tz;
  return city.replace(/_/g, ' ').toLowerCase();
};

/**
 * A store or system error in the journal's voice: each sentence starts lowercase (a
 * proper-noun phrase like "Open Food Facts" keeps its capitals), and the line ends in a
 * full stop. "Couldn’t read that meal just now. Try again?" → "couldn’t read that meal
 * just now. try again?"
 */
export const softError = (msg: string): string => {
  const text = msg.trim().replace(/\s+/g, ' ');
  if (text.length === 0) return 'something went wrong just now.';
  const lowered = text.replace(
    /(^|[.!?]\s+)([A-Z])([^\s]*)(\s+[A-Z]?)?/g,
    (all, lead, cap, rest, next) => {
      const properNoun = /[A-Z]/.test(rest) || (next !== undefined && /[A-Z]$/.test(next));
      return properNoun ? all : `${lead}${cap.toLowerCase()}${rest}${next ?? ''}`;
    },
  );
  return /[.!?…]$/.test(lowered) ? lowered : `${lowered}.`;
};

export const isDayString = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
