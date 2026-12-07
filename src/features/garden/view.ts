import { type AreaKey, computeStage, type GrowthGoal, type Stage } from '@/domain';
import type { AreaRow, CheckinRow, GoalRow } from '@/lib/db';

export type PlantView = { goal: GoalRow; area: AreaKey; stage: Stage; composted: boolean };
export type BedView = { area: AreaRow; plants: PlantView[] };
export type GardenView = { beds: BedView[]; seeds: GoalRow[] };

export const toGrowthGoal = (g: GoalRow): GrowthGoal | null =>
  g.type
    ? { type: g.type, status: g.status, target_value: g.target_value, cadence: g.cadence }
    : null;

export function stageOf(goal: GoalRow, checkins: CheckinRow[], today: string): Stage {
  const growth = toGrowthGoal(goal);
  if (!growth) return 0;
  return computeStage(
    growth,
    checkins.filter((c) => c.goal_id === goal.id),
    today,
  );
}

/** Six beds in order, each with its plants (composted ones last), plus the seeds tray. */
export function gardenView(
  areas: AreaRow[],
  goals: GoalRow[],
  checkins: CheckinRow[],
  today: string,
): GardenView {
  const beds = [...areas]
    .sort((a, b) => a.sort - b.sort)
    .map((area) => ({
      area,
      plants: goals
        .filter((g) => g.area_id === area.id && g.status !== 'seed')
        .map((goal) => ({
          goal,
          area: area.key,
          stage: stageOf(goal, checkins, today),
          composted: goal.status === 'composted',
        }))
        .sort((a, b) => Number(a.composted) - Number(b.composted)),
    }));
  return { beds, seeds: goals.filter((g) => g.status === 'seed') };
}
