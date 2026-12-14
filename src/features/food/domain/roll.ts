/**
 * The camera roll picker's pure parts: which instants a local day covers, and where a
 * chosen photo lands in the tray. No React, no IO.
 */
import { addDays, startOfDayIso } from './day';

/** One photo from the device's library. `takenAt` is ISO. */
export type RollPhoto = { id: string; uri: string; takenAt: string };

/** [start, end) of the local day in epoch milliseconds. */
export const dayWindowMs = (day: string, tz: string): { start: number; end: number } => ({
  start: Date.parse(startOfDayIso(day, tz)),
  end: Date.parse(startOfDayIso(addDays(day, 1), tz)),
});

/**
 * A library timestamp as ISO. The library reports milliseconds; a value too small to be
 * milliseconds in this century is read as seconds.
 */
export const libraryTimeToIso = (value: number): string =>
  new Date(value < 1e11 ? value * 1000 : value).toISOString();

/**
 * How far from the tray's left edge slot `index` is drawn. Slots sit side by side; once
 * the row is wider than the tray it scrolls to its end, so the newest slot sits against
 * the right edge.
 */
export const traySlotX = (index: number, slotW: number, gap: number, trayW: number): number => {
  const natural = index * (slotW + gap);
  return Math.max(0, Math.min(natural, trayW - slotW));
};

/** Oldest first: the order the meals were eaten in. */
export const byTakenAsc = (a: RollPhoto, b: RollPhoto) => a.takenAt.localeCompare(b.takenAt);
