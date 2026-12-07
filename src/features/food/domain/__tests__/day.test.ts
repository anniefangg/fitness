import { describe, expect, it } from '@jest/globals';

import {
  addDays,
  dayRange,
  formatDayLabel,
  formatTime,
  guessMealType,
  localDayOf,
  startOfDayIso,
  tzOffsetMs,
} from '../day';

const LONDON = 'Europe/London';
const TORONTO = 'America/Toronto';

describe('localDayOf', () => {
  it('uses the wall clock of the given zone', () => {
    expect(localDayOf('2026-12-03T23:30:00Z', LONDON)).toBe('2026-12-03');
    expect(localDayOf('2026-12-03T23:30:00Z', 'Asia/Tokyo')).toBe('2026-12-04');
    expect(localDayOf('2026-12-04T03:30:00Z', TORONTO)).toBe('2026-12-03');
  });

  it('a 23:30 local meal lands on the local day, in London and in Toronto', () => {
    // 23:30 London on 3 Dec is 23:30Z (GMT in winter).
    const londonLate = '2026-12-03T23:30:00+00:00';
    expect(localDayOf(londonLate, LONDON)).toBe('2026-12-03');
    // The same instant is 18:30 in Toronto: still the 3rd there too.
    expect(localDayOf(londonLate, TORONTO)).toBe('2026-12-03');
    // 23:30 Toronto on 3 Dec is 04:30Z on the 4th; it must stay the 3rd in Toronto
    // and would read as the 4th if someone summarised it from London.
    const torontoLate = '2026-12-03T23:30:00-05:00';
    expect(localDayOf(torontoLate, TORONTO)).toBe('2026-12-03');
    expect(localDayOf(torontoLate, LONDON)).toBe('2026-12-04');
    // Summer: 23:30 BST is 22:30Z, still the same day in London.
    expect(localDayOf('2026-07-10T23:30:00+01:00', LONDON)).toBe('2026-07-10');
  });
});

describe('startOfDayIso', () => {
  it('is local midnight in winter and summer', () => {
    expect(startOfDayIso('2026-12-03', LONDON)).toBe('2026-12-03T00:00:00.000Z');
    expect(startOfDayIso('2026-07-10', LONDON)).toBe('2026-07-09T23:00:00.000Z');
    expect(startOfDayIso('2026-12-03', TORONTO)).toBe('2026-12-03T05:00:00.000Z');
    expect(startOfDayIso('2026-07-10', TORONTO)).toBe('2026-07-10T04:00:00.000Z');
  });

  it('handles the London spring-forward day (2026-03-29, 23 hours long)', () => {
    const start = startOfDayIso('2026-03-29', LONDON);
    const next = startOfDayIso('2026-03-30', LONDON);
    expect(start).toBe('2026-03-29T00:00:00.000Z');
    expect(next).toBe('2026-03-29T23:00:00.000Z');
    expect(Date.parse(next) - Date.parse(start)).toBe(23 * 3_600_000);
    expect(localDayOf(start, LONDON)).toBe('2026-03-29');
    // 00:30 and 23:30 local on the 29th both belong to the 29th.
    expect(localDayOf('2026-03-29T00:30:00Z', LONDON)).toBe('2026-03-29');
    expect(localDayOf('2026-03-29T22:30:00Z', LONDON)).toBe('2026-03-29');
    expect(localDayOf('2026-03-29T23:30:00Z', LONDON)).toBe('2026-03-30');
  });

  it('handles the London fall-back day (2026-10-25, 25 hours long)', () => {
    const start = startOfDayIso('2026-10-25', LONDON);
    const next = startOfDayIso('2026-10-26', LONDON);
    expect(start).toBe('2026-10-24T23:00:00.000Z');
    expect(next).toBe('2026-10-26T00:00:00.000Z');
    expect(Date.parse(next) - Date.parse(start)).toBe(25 * 3_600_000);
    expect(localDayOf(start, LONDON)).toBe('2026-10-25');
    expect(localDayOf('2026-10-25T23:30:00Z', LONDON)).toBe('2026-10-25');
    expect(localDayOf('2026-10-24T22:59:00Z', LONDON)).toBe('2026-10-24');
  });

  it('round-trips with localDayOf across a whole year', () => {
    let day = '2026-01-01';
    for (let i = 0; i < 365; i += 1) {
      for (const tz of [LONDON, TORONTO, 'Australia/Sydney']) {
        const start = startOfDayIso(day, tz);
        expect(localDayOf(start, tz)).toBe(day);
        expect(localDayOf(new Date(Date.parse(start) - 1).toISOString(), tz)).toBe(
          addDays(day, -1),
        );
      }
      day = addDays(day, 1);
    }
  });

  it('reports offsets', () => {
    expect(tzOffsetMs(Date.parse('2026-07-10T12:00:00Z'), LONDON)).toBe(3_600_000);
    expect(tzOffsetMs(Date.parse('2026-12-10T12:00:00Z'), TORONTO)).toBe(-5 * 3_600_000);
  });
});

describe('addDays and dayRange', () => {
  it('crosses months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('returns n days ending at endDay, oldest first', () => {
    expect(dayRange('2026-12-03', 3)).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    expect(dayRange('2026-01-02', 4)).toEqual([
      '2025-12-30',
      '2025-12-31',
      '2026-01-01',
      '2026-01-02',
    ]);
    expect(dayRange('2026-12-03', 0)).toEqual([]);
  });
});

describe('guessMealType', () => {
  const at = (hhmm: string) => `2026-12-03T${hhmm}:00Z`; // London winter = UTC
  it('follows the time bands', () => {
    expect(guessMealType(at('05:00'), LONDON)).toBe('breakfast');
    expect(guessMealType(at('10:29'), LONDON)).toBe('breakfast');
    expect(guessMealType(at('10:30'), LONDON)).toBe('lunch');
    expect(guessMealType(at('14:29'), LONDON)).toBe('lunch');
    expect(guessMealType(at('14:30'), LONDON)).toBe('snack');
    expect(guessMealType(at('16:59'), LONDON)).toBe('snack');
    expect(guessMealType(at('17:00'), LONDON)).toBe('dinner');
    expect(guessMealType(at('21:29'), LONDON)).toBe('dinner');
    expect(guessMealType(at('21:30'), LONDON)).toBe('snack');
    expect(guessMealType(at('04:59'), LONDON)).toBe('snack');
  });

  it('uses the zone, not UTC', () => {
    // 12:00Z is 07:00 in Toronto: breakfast there, lunch in London.
    expect(guessMealType(at('12:00'), TORONTO)).toBe('breakfast');
    expect(guessMealType(at('12:00'), LONDON)).toBe('lunch');
  });
});

describe('formatTime', () => {
  it('is lowercase 12-hour with no leading zero', () => {
    expect(formatTime('2026-12-03T08:40:00Z', LONDON)).toBe('8:40 am');
    expect(formatTime('2026-12-03T00:05:00Z', LONDON)).toBe('12:05 am');
    expect(formatTime('2026-12-03T12:00:00Z', LONDON)).toBe('12:00 pm');
    expect(formatTime('2026-12-03T23:30:00Z', LONDON)).toBe('11:30 pm');
    expect(formatTime('2026-07-10T07:40:00Z', LONDON)).toBe('8:40 am');
    expect(formatTime('2026-12-03T13:07:00Z', TORONTO)).toBe('8:07 am');
  });
});

describe('formatDayLabel', () => {
  it('names today and yesterday, else a short lowercase date', () => {
    expect(formatDayLabel('2026-12-03', '2026-12-03')).toBe('today');
    expect(formatDayLabel('2026-12-02', '2026-12-03')).toBe('yesterday');
    expect(formatDayLabel('2026-12-03', '2026-12-05')).toBe('thu 3 dec');
    expect(formatDayLabel('2026-01-01', '2026-01-03')).toBe('thu 1 jan');
    expect(formatDayLabel('2026-12-04', '2026-12-03')).toBe('fri 4 dec');
  });
});
