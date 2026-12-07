import { describe, expect, it } from '@jest/globals';

import type { AreaRow, CheckinRow, GoalRow } from '@/lib/db';

import { gardenView } from '../view';

const areas: AreaRow[] = [
  { id: 'a2', key: 'money', name: 'Money', sort: 2 },
  { id: 'a1', key: 'body', name: 'Body', sort: 1 },
];

const goal = (id: string, patch: Partial<GoalRow>): GoalRow => ({
  id,
  area_id: 'a1',
  entry_id: null,
  type: 'target',
  title: id,
  metric: null,
  target_value: 500,
  unit: 'GBP',
  cadence: null,
  status: 'growing',
  composted_at: null,
  created_at: '2026-10-01T00:00:00Z',
  ...patch,
});

const checkin = (goal_id: string, value: number): CheckinRow => ({
  id: `${goal_id}-${value}`,
  goal_id,
  date: '2026-10-20',
  value,
  source: 'manual',
  created_at: '2026-10-20T00:00:00Z',
});

describe('gardenView', () => {
  const goals = [
    goal('lisbon', { area_id: 'a2' }),
    goal('old', { status: 'composted' }),
    goal('spin', { type: 'habit', target_value: null, cadence: { count: 3, period: 'week' } }),
    goal('pottery', { status: 'seed', area_id: null, type: null }),
  ];
  const view = gardenView(
    areas,
    goals,
    [checkin('lisbon', 250), checkin('old', 500)],
    '2026-10-20',
  );

  it('orders beds by sort', () => {
    expect(view.beds.map((b) => b.area.key)).toEqual(['body', 'money']);
  });

  it('derives each plant’s stage from its own check-ins only', () => {
    const money = view.beds[1].plants;
    expect(money.map((p) => [p.goal.id, p.stage])).toEqual([['lisbon', 2]]);
    expect(view.beds[0].plants.find((p) => p.goal.id === 'spin')?.stage).toBe(0);
  });

  it('keeps composted goals in their bed, after the living ones', () => {
    expect(view.beds[0].plants.map((p) => [p.goal.id, p.composted])).toEqual([
      ['spin', false],
      ['old', true],
    ]);
  });

  it('puts seeds in the tray, not a bed', () => {
    expect(view.seeds.map((g) => g.id)).toEqual(['pottery']);
    expect(view.beds.flatMap((b) => b.plants).some((p) => p.goal.id === 'pottery')).toBe(false);
  });
});
