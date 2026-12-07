import { describe, expect, it } from '@jest/globals';

import {
  fmtCount,
  fmtG,
  fmtKcal,
  fmtLongDate,
  fmtMacros,
  fmtPair,
  fmtPct,
  fmtShortDate,
  fmtSpan,
  fmtZoneCity,
  isDayString,
  softError,
} from '../format';

describe('softError', () => {
  it('lowercases each sentence and closes the line', () => {
    expect(softError('Couldn’t read that meal just now. Try again?')).toBe(
      'couldn’t read that meal just now. try again?',
    );
    expect(softError('Couldn’t load your food log')).toBe('couldn’t load your food log.');
    expect(softError('That meal isn’t loaded')).toBe('that meal isn’t loaded.');
  });

  it('keeps proper-noun phrases and acronyms', () => {
    expect(softError('Open Food Facts isn’t answering right now')).toBe(
      'Open Food Facts isn’t answering right now.',
    );
    expect(softError('JSON parse error')).toBe('JSON parse error.');
    expect(softError('   ')).toBe('something went wrong just now.');
  });
});

describe('food format', () => {
  it('writes kcal with a thousands separator and no unit', () => {
    expect(fmtKcal(1443.4)).toBe('1,443');
    expect(fmtKcal(785)).toBe('785');
    expect(fmtKcal(Number.NaN)).toBe('0');
  });

  it('puts a thin space before the unit', () => {
    expect(fmtG(150)).toBe('150 g');
    expect(fmtPair(62, 120, 'g')).toBe('62 / 120 g');
  });

  it('writes one muted macro line', () => {
    expect(fmtMacros({ kcal: 0, protein_g: 46.2, carbs_g: 0, fat_g: 5 })).toBe('p 46 · c 0 · f 5');
    expect(fmtPct(0.234)).toBe('23%');
  });

  it('counts small numbers in words', () => {
    expect(fmtCount(5, 'day')).toBe('five days');
    expect(fmtCount(1, 'day')).toBe('one day');
    expect(fmtCount(0, 'day')).toBe('no days');
    expect(fmtCount(12, 'day')).toBe('12 days');
  });

  it('writes dates in lowercase words', () => {
    expect(fmtLongDate('2026-12-07')).toBe('monday 7 december');
    expect(fmtShortDate('2026-12-01')).toBe('tue 1 dec');
    expect(fmtSpan('2026-12-01', '2026-12-07')).toBe('1–7 december');
    expect(fmtSpan('2026-11-28', '2026-12-04')).toBe('28 november – 4 december');
  });

  it('names the zone by its city', () => {
    expect(fmtZoneCity('America/Chicago')).toBe('chicago');
    expect(fmtZoneCity('America/Argentina/Buenos_Aires')).toBe('buenos aires');
    expect(fmtZoneCity('UTC')).toBe('utc');
  });

  it('recognises a day string', () => {
    expect(isDayString('2026-12-07')).toBe(true);
    expect(isDayString('2026-13-07')).toBe(false);
    expect(isDayString('today')).toBe(false);
    expect(isDayString(undefined)).toBe(false);
  });
});
