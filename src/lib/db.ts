/**
 * App-facing row types. They narrow the generated types in database.types.ts
 * (e.g. cadence is a Cadence, not Json); the checks at the bottom fail to
 * compile if a column is added or removed without updating them.
 */
import type { AreaKey, Cadence, GoalStatus, GoalType } from '@/domain';

import type { Database } from './database.types';

export type AreaRow = { id: string; key: AreaKey; name: string; sort: number };

export type GoalRow = {
  id: string;
  area_id: string | null;
  entry_id: string | null;
  type: GoalType | null;
  title: string;
  metric: string | null;
  target_value: number | null;
  unit: string | null;
  cadence: Cadence | null;
  status: GoalStatus;
  composted_at: string | null;
  created_at: string;
};

export type CheckinRow = {
  id: string;
  goal_id: string;
  date: string;
  value: number;
  source: 'manual' | 'health' | 'calendar';
  created_at: string;
};

/** What the brain-dump Edge Function returns. Mirrors supabase/functions/brain-dump/proposals.ts. */
export type ProposedGoal = {
  area: AreaKey;
  title: string;
  type: GoalType;
  metric: string | null;
  target_value: number | null;
  unit: string | null;
  cadence: Cadence | null;
};
export type ProposedSeed = { area: AreaKey | null; title: string };
export type Proposal = {
  summary: string;
  goals: ProposedGoal[];
  seeds: ProposedSeed[];
  /** 'simple' = the free rule-based parser (no Anthropic key configured). */
  mode?: 'ai' | 'simple';
};

/** One item confirmed by the user, as sent to save_brain_dump. */
export type ConfirmedItem =
  (ProposedGoal & { status: 'growing' }) | (ProposedSeed & { status: 'seed' });

// Compile-time guard: same columns as the database. The app never needs user_id (RLS scopes every row).
type Tables = Database['public']['Tables'];
type SameKeys<A, B> = [Exclude<keyof A, keyof B>, Exclude<keyof B, keyof A>] extends [never, never]
  ? true
  : { missingOrExtra: [Exclude<keyof A, keyof B>, Exclude<keyof B, keyof A>] };
const assertTrue = <T extends true>() => undefined as unknown as T;
export const _columnChecks = [
  assertTrue<SameKeys<GoalRow, Omit<Tables['goal']['Row'], 'user_id'>>>(),
  assertTrue<SameKeys<CheckinRow, Omit<Tables['checkin']['Row'], 'user_id' | 'external_id'>>>(),
  assertTrue<SameKeys<AreaRow, Omit<Tables['area']['Row'], 'user_id'>>>(),
];
