import { describe, expect, it } from '@jest/globals';

import type { ProposedGoal } from '@/lib/db';

import { confirmedItems } from '../confirm';

const goal = (title: string): ProposedGoal => ({
  area: 'body',
  title,
  type: 'milestone',
  metric: null,
  target_value: null,
  unit: null,
  cadence: null,
});

describe('confirmedItems', () => {
  it('saves only kept items, goals as growing and seeds as seeds', () => {
    const items = confirmedItems(
      [goal(' a '), goal('b'), goal('c')],
      ['kept', 'pending', 'discarded'],
      [{ area: null, title: 'idea' }],
      ['kept'],
    );
    expect(items).toEqual([
      { ...goal('a'), status: 'growing' },
      { area: null, title: 'idea', status: 'seed' },
    ]);
  });

  it('saves nothing when nothing is confirmed', () => {
    expect(confirmedItems([goal('a')], ['pending'], [], [])).toEqual([]);
  });
});
