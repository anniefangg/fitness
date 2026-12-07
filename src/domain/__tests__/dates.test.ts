import { describe, expect, it } from '@jest/globals';

import { localDay, weekIndex } from '../dates';

describe('weekIndex', () => {
  it('weeks start on Monday', () => {
    expect(weekIndex('2026-10-19')).toBe(weekIndex('2026-10-25')); // Mon..Sun
    expect(weekIndex('2026-10-26')).toBe(weekIndex('2026-10-25') + 1); // next Mon
    expect(weekIndex('2026-10-18')).toBe(weekIndex('2026-10-19') - 1); // previous Sun
  });

  it('is consecutive across a year boundary', () => {
    expect(weekIndex('2027-01-04') - weekIndex('2026-12-28')).toBe(1);
  });
});

describe('localDay', () => {
  it('formats the local calendar day', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
