import { beforeEach, describe, expect, it, jest } from '@jest/globals';

import { localDay } from '@/domain';
import type { GoalRow } from '@/lib/db';

import { useGarden } from '../garden';

type Result = { data: unknown; error: { message: string } | null };
const mockInsertResult = jest.fn<() => Result>();
const mockUpdateCalls: unknown[] = [];

jest.mock('@/lib/supabase', () => {
  const single = (table: string, payload: Record<string, unknown>) => () =>
    Promise.resolve(
      table === 'checkin' ? mockInsertResult() : { data: { ...mockGoal, ...payload }, error: null },
    );
  return {
    supabase: {
      from: (table: string) => ({
        insert: (payload: Record<string, unknown>) => ({
          select: () => ({ single: single(table, payload) }),
        }),
        update: (payload: Record<string, unknown>) => {
          mockUpdateCalls.push(payload);
          return { eq: () => ({ select: () => ({ single: single(table, payload) }) }) };
        },
      }),
    },
  };
});

// jest.mock is hoisted; mockGoal is only read lazily inside the factory's functions.
const mockGoal: GoalRow = {
  id: 'g1',
  area_id: 'a1',
  entry_id: null,
  type: 'target',
  title: 'Save for Lisbon',
  metric: 'saved',
  target_value: 500,
  unit: 'GBP',
  cadence: null,
  status: 'growing',
  composted_at: null,
  created_at: '2026-10-01T00:00:00Z',
};

const savedCheckin = (value: number) => ({
  data: {
    id: `c-${value}`,
    goal_id: 'g1',
    date: localDay(),
    value,
    source: 'manual',
    created_at: '',
  },
  error: null,
});

describe('garden store check-ins', () => {
  beforeEach(() => {
    mockUpdateCalls.length = 0;
    useGarden.setState({ goals: [mockGoal], checkins: [], areas: [], loaded: true });
  });

  it('adds the check-in and keeps a growing target growing', async () => {
    mockInsertResult.mockReturnValue(savedCheckin(100));
    await useGarden.getState().checkIn('g1', 100);
    expect(useGarden.getState().checkins.map((c) => c.id)).toEqual(['c-100']);
    expect(mockUpdateCalls).toEqual([]);
  });

  it('marks a target bloomed when it reaches 100%', async () => {
    mockInsertResult.mockReturnValue(savedCheckin(500));
    await useGarden.getState().checkIn('g1', 500);
    expect(mockUpdateCalls).toEqual([{ status: 'bloomed' }]);
    expect(useGarden.getState().goals[0].status).toBe('bloomed');
  });

  it('rolls back the optimistic check-in if saving fails', async () => {
    mockInsertResult.mockReturnValue({ data: null, error: { message: 'offline' } });
    await expect(useGarden.getState().checkIn('g1', 100)).rejects.toThrow('offline');
    expect(useGarden.getState().checkins).toEqual([]);
  });
});
