import { describe, expect, it } from '@jest/globals';

import { formatAmount, progressLabel } from '../progress';

const TODAY = '2026-10-20';

describe('progressLabel', () => {
  it('habit shows this week against cadence', () => {
    const goal = {
      type: 'habit' as const,
      status: 'growing' as const,
      target_value: null,
      cadence: { count: 3, period: 'week' as const },
      unit: 'sessions',
    };
    const checkins = [
      { date: '2026-10-18', value: 1 },
      { date: '2026-10-19', value: 1 },
      { date: TODAY, value: 1 },
    ];
    expect(progressLabel(goal, checkins, TODAY)).toBe('2 of 3 this week');
  });

  it('target shows amount against target', () => {
    const goal = {
      type: 'target' as const,
      status: 'growing' as const,
      target_value: 500,
      cadence: null,
      unit: 'GBP',
    };
    expect(progressLabel(goal, [{ date: TODAY, value: 100 }], TODAY)).toBe('£100 / £500');
  });
});

describe('formatAmount', () => {
  it.each([
    [500, 'GBP', '£500'],
    [12.5, '£', '£12.50'],
    [8, 'hours', '8 hours'],
    [3, null, '3'],
  ])('%p %p → %p', (n, unit, out) => {
    expect(formatAmount(n, unit)).toBe(out);
  });
});
