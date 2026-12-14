/** Demo camera roll: the seed's food photos, spread back over today. */
import type { RollPhoto } from '../domain/roll';

import { PHOTOS } from './seed';

const STEP_MS = 50 * 60_000;

export const demoRoll = (start: number, nowMs: number = Date.now()): RollPhoto[] =>
  Object.entries(PHOTOS).map(([key, uri], i) => ({
    id: `demo-roll-${key}`,
    uri,
    takenAt: new Date(Math.max(start, nowMs - (i + 1) * STEP_MS)).toISOString(),
  }));
