import { describe, expect, it } from '@jest/globals';

import { computeStage, deriveStatus } from '../growth';
import type { GrowthCheckin, GrowthGoal } from '../types';

const TODAY = '2026-10-20';

const habit: GrowthGoal = {
  type: 'habit',
  status: 'growing',
  target_value: null,
  cadence: { count: 3, period: 'week' },
};
const target: GrowthGoal = { type: 'target', status: 'growing', target_value: 500, cadence: null };
const milestone: GrowthGoal = {
  type: 'milestone',
  status: 'growing',
  target_value: null,
  cadence: null,
};
const project: GrowthGoal = {
  type: 'project',
  status: 'growing',
  target_value: null,
  cadence: null,
};

const ci = (date: string, value = 1): GrowthCheckin => ({ date, value });
/** `n` check-ins in the Monday-start week beginning `monday`. */
const week = (monday: string, n: number) => {
  const [y, m, d] = monday.split('-').map(Number);
  return Array.from({ length: n }, (_, i) => {
    const day = new Date(Date.UTC(y, m - 1, d + i));
    return ci(day.toISOString().slice(0, 10));
  });
};

describe('computeStage: shared rules', () => {
  it.each([habit, target, milestone, project])('$type with no history is stage 0', (goal) => {
    expect(computeStage(goal, [], TODAY)).toBe(0);
  });

  it('seeds never grow', () => {
    expect(computeStage({ ...target, status: 'seed' }, [ci(TODAY, 500)], TODAY)).toBe(0);
  });

  it('ignores check-ins dated in the future', () => {
    expect(computeStage(target, [ci('2026-10-21', 500)], TODAY)).toBe(0);
  });

  it('composted goals keep the stage they reached', () => {
    expect(computeStage({ ...target, status: 'composted' }, [ci(TODAY, 250)], TODAY)).toBe(2);
  });
});

describe('computeStage: habit (3x/week, rolling 4-week window)', () => {
  it('the first check-in sprouts it', () => {
    expect(computeStage(habit, [ci(TODAY)], TODAY)).toBe(1);
  });

  it('one met week is still a sprout', () => {
    expect(computeStage(habit, week('2026-10-12', 3), TODAY)).toBe(1);
  });

  it('grows one stage per met week inside the window', () => {
    const two = [...week('2026-09-28', 3), ...week('2026-10-05', 3)];
    expect(computeStage(habit, two, TODAY)).toBe(2);
    const four = [...two, ...week('2026-10-12', 3), ...week('2026-10-19', 3)];
    expect(computeStage(habit, four, '2026-10-25')).toBe(4);
  });

  it('counts met weeks with a gap inside the same window', () => {
    const gappy = [...week('2026-09-28', 3), ...week('2026-10-12', 3), ...week('2026-10-19', 3)];
    expect(computeStage(habit, gappy, '2026-10-25')).toBe(3);
  });

  it('weeks under the cadence do not count', () => {
    const short = [...week('2026-09-28', 2), ...week('2026-10-05', 2), ...week('2026-10-12', 2)];
    expect(computeStage(habit, short, TODAY)).toBe(1);
  });

  it('missed weeks pause growth instead of shrinking it', () => {
    const strong = [...week('2026-08-03', 3), ...week('2026-08-10', 3), ...week('2026-08-17', 3)];
    expect(computeStage(habit, strong, '2026-08-23')).toBe(3);
    // Two months of nothing later, still stage 3.
    expect(computeStage(habit, strong, TODAY)).toBe(3);
  });

  it('caps at 4', () => {
    const many = ['2026-09-07', '2026-09-14', '2026-09-21', '2026-09-28', '2026-10-05'].flatMap(
      (m) => week(m, 5),
    );
    expect(computeStage(habit, many, TODAY)).toBe(4);
  });

  it('treats a missing cadence as once a week', () => {
    const noCadence = { ...habit, cadence: null };
    expect(computeStage(noCadence, [ci('2026-10-12'), ci('2026-10-19')], TODAY)).toBe(2);
  });
});

describe('computeStage: target (£500)', () => {
  it.each([
    [1, 1],
    [100, 1],
    [125, 1],
    [250, 2],
    [375, 3],
    [499, 3],
    [500, 4],
    [900, 4],
  ])('£%i saved → stage %i', (amount, stage) => {
    expect(computeStage(target, [ci(TODAY, amount)], TODAY)).toBe(stage);
  });

  it('sums check-ins', () => {
    expect(computeStage(target, [ci('2026-10-01', 200), ci(TODAY, 100)], TODAY)).toBe(2);
  });

  it('a later withdrawal never shrinks the plant', () => {
    const history = [ci('2026-10-01', 300), ci('2026-10-10', -200)];
    expect(computeStage(target, history, TODAY)).toBe(2);
  });

  it('sprouts without a target value but cannot bloom', () => {
    expect(computeStage({ ...target, target_value: null }, [ci(TODAY, 1000)], TODAY)).toBe(1);
  });
});

describe('computeStage: milestone and project', () => {
  it('a milestone blooms when done', () => {
    expect(computeStage(milestone, [ci(TODAY)], TODAY)).toBe(4);
  });

  it.each([
    [1, 1],
    [2, 1],
    [3, 2],
    [6, 3],
    [10, 4],
    [25, 4],
  ])('a project with %i sessions is stage %i', (n, stage) => {
    const sessions = Array.from({ length: n }, () => ci(TODAY));
    expect(computeStage(project, sessions, TODAY)).toBe(stage);
  });
});

describe('never shrinks', () => {
  // Deterministic pseudo-random histories: adding a check-in never lowers the stage.
  let seed = 42;
  const rand = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
  const randomDay = () => {
    const d = new Date(Date.UTC(2026, 6, 1 + Math.floor(rand() * 110)));
    return d.toISOString().slice(0, 10);
  };

  it.each([habit, target, milestone, project])('$type', (goal) => {
    for (let run = 0; run < 50; run++) {
      const history: GrowthCheckin[] = [];
      let last = 0;
      for (let i = 0; i < 30; i++) {
        const value = goal.type === 'target' ? Math.round(rand() * 120) - 20 : 1;
        history.push(ci(randomDay(), value));
        const stage = computeStage(goal, history, TODAY);
        expect(stage).toBeGreaterThanOrEqual(last);
        last = stage;
      }
    }
  });
});

describe('deriveStatus', () => {
  it('targets and milestones bloom at stage 4', () => {
    expect(deriveStatus(target, 4)).toBe('bloomed');
    expect(deriveStatus(milestone, 4)).toBe('bloomed');
    expect(deriveStatus(target, 3)).toBe('growing');
  });

  it('habits and projects keep growing', () => {
    expect(deriveStatus(habit, 4)).toBe('growing');
    expect(deriveStatus(project, 4)).toBe('growing');
  });

  it('leaves seeds and compost alone', () => {
    expect(deriveStatus({ ...target, status: 'composted' }, 4)).toBe('composted');
    expect(deriveStatus({ ...target, status: 'seed' }, 0)).toBe('seed');
  });
});
