import { weekIndex } from './dates';
import type { GoalStatus, GrowthCheckin, GrowthGoal, Stage } from './types';

/**
 * Growth rules. Stages are derived from check-in history, never stored.
 *
 * - Any first check-in sprouts the plant (stage 1).
 * - habit: the best run of weeks that met the cadence, within any rolling
 *   4-week window. 2/3/4 of 4 weeks met → stage 2/3/4.
 * - target: total of positive check-ins. 25/50/75% → 1/2/3, 100% → 4 (bloom).
 *   Withdrawals show in the progress label but never shrink the plant.
 * - milestone: blooms (4) when marked done.
 * - project: logged sessions, 1/3/6/10 → 1/2/3/4.
 *
 * Adding any check-in (even a back-dated or negative one) can never lower a
 * stage, so a missed week pauses growth and never shrinks the plant. Check-ins dated after
 * `today` are ignored.
 */

export const HABIT_WINDOW_WEEKS = 4;
export const PROJECT_THRESHOLDS = [1, 3, 6, 10] as const;

const clampStage = (n: number) => Math.max(0, Math.min(4, Math.floor(n))) as Stage;

export function computeStage(goal: GrowthGoal, checkins: GrowthCheckin[], today: string): Stage {
  if (goal.status === 'seed') return 0;
  const past = checkins.filter((c) => c.date <= today);
  if (past.length === 0) return 0;

  switch (goal.type) {
    case 'habit':
      return habitStage(goal, past);
    case 'target':
      return targetStage(goal, past);
    case 'milestone':
      return past.some((c) => c.value > 0) ? 4 : 0;
    case 'project': {
      const sessions = past.filter((c) => c.value > 0).length;
      return clampStage(PROJECT_THRESHOLDS.filter((t) => sessions >= t).length);
    }
  }
}

function habitStage(goal: GrowthGoal, checkins: GrowthCheckin[]): Stage {
  const perWeek = goal.cadence?.count ?? 1;
  const totals = new Map<number, number>();
  for (const c of checkins) {
    const w = weekIndex(c.date);
    totals.set(w, (totals.get(w) ?? 0) + c.value);
  }
  if (![...totals.values()].some((v) => v > 0)) return 0;

  const metWeeks = new Set([...totals].filter(([, v]) => v >= perWeek).map(([w]) => w));
  let best = 0;
  for (const start of metWeeks) {
    let inWindow = 0;
    for (let w = start; w < start + HABIT_WINDOW_WEEKS; w++) if (metWeeks.has(w)) inWindow++;
    best = Math.max(best, inWindow);
  }
  // One met week is still a sprout; growth starts once consistency shows.
  return clampStage(Math.max(1, best));
}

function targetStage(goal: GrowthGoal, checkins: GrowthCheckin[]): Stage {
  const target = goal.target_value;
  const grown = checkins.reduce((n, c) => n + Math.max(0, c.value), 0);
  if (grown <= 0) return 0;
  if (!target || target <= 0) return 1;
  const fraction = grown / target;
  if (fraction >= 1) return 4;
  return clampStage(Math.max(1, fraction * 4));
}

/** Targets and milestones are finished when they bloom; habits and projects keep growing. */
export function deriveStatus(goal: GrowthGoal, stage: Stage): GoalStatus {
  if (goal.status === 'seed' || goal.status === 'composted') return goal.status;
  const finishes = goal.type === 'target' || goal.type === 'milestone';
  return finishes && stage === 4 ? 'bloomed' : 'growing';
}
