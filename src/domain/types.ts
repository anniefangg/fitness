export const AREA_KEYS = ['body', 'money', 'people', 'travel', 'work', 'projects'] as const;
export type AreaKey = (typeof AREA_KEYS)[number];

export const GOAL_TYPES = ['habit', 'target', 'milestone', 'project'] as const;
export type GoalType = (typeof GOAL_TYPES)[number];

export type GoalStatus = 'seed' | 'growing' | 'bloomed' | 'composted';

/** How often a habit should happen. Only weekly cadences in Phase 1. */
export type Cadence = { count: number; period: 'week' };

export type Stage = 0 | 1 | 2 | 3 | 4;

export type GrowthGoal = {
  type: GoalType;
  status: GoalStatus;
  target_value: number | null;
  cadence: Cadence | null;
};

/** `date` is the user's local calendar day, `YYYY-MM-DD`. */
export type GrowthCheckin = { date: string; value: number };
