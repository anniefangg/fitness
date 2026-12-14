/** Demo camera roll: the seed's food photos today, and again on the three days before. */
import type { RollPhoto } from '../domain/roll';

import { PHOTOS } from './seed';

const STEP_MS = 50 * 60_000;
const DAY_MS = 24 * 60 * 60_000;
const EARLIER_DAYS = 3;

/**
 * Photos from `start` on, newest first. `todayStart` is the first instant of today:
 * today's photos step back from now, earlier days hold two each around midday.
 */
export const demoRoll = (
  start: number,
  todayStart: number,
  nowMs: number = Date.now(),
): RollPhoto[] => {
  const entries = Object.entries(PHOTOS);
  const today: RollPhoto[] = entries.map(([key, uri], i) => ({
    id: `demo-roll-${key}`,
    uri,
    takenAt: new Date(Math.max(todayStart, nowMs - (i + 1) * STEP_MS)).toISOString(),
  }));
  const earlier: RollPhoto[] = [];
  for (let d = 1; d <= EARLIER_DAYS; d++) {
    for (let n = 0; n < 2; n++) {
      const [key, uri] = entries[(d * 2 + n) % entries.length];
      earlier.push({
        id: `demo-roll-${key}-d${d}`,
        uri,
        takenAt: new Date(todayStart - d * DAY_MS + (19 - n * 6) * 3_600_000).toISOString(),
      });
    }
  }
  return [...today, ...earlier].filter((p) => Date.parse(p.takenAt) >= start);
};
