/**
 * Calendar-day helpers. Check-in dates are local `YYYY-MM-DD` strings, so all
 * maths happens on those strings via UTC to stay clear of timezone shifts.
 */

const DAY_MS = 86_400_000;

const toUtcMs = (date: string) => {
  const [y, m, d] = date.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

/** Index of the Monday-start week containing `date`. Consecutive weeks differ by 1. */
export const weekIndex = (date: string) => {
  const days = Math.floor(toUtcMs(date) / DAY_MS);
  // 1970-01-01 was a Thursday; shift so weeks start on Monday.
  return Math.floor((days + 3) / 7);
};

/** The local calendar day for a Date, as `YYYY-MM-DD`. */
export const localDay = (d: Date = new Date()) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
