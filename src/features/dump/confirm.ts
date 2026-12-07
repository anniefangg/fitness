import type { ConfirmedItem, ProposedGoal, ProposedSeed } from '@/lib/db';

import type { Decision } from './ProposalCard';

/** Only items the user explicitly kept are saved. Pending and discarded items never are. */
export function confirmedItems(
  goals: ProposedGoal[],
  goalDecisions: Decision[],
  seeds: ProposedSeed[],
  seedDecisions: Decision[],
): ConfirmedItem[] {
  return [
    ...goals
      .filter((_, i) => goalDecisions[i] === 'kept')
      .map((g) => ({ ...g, title: g.title.trim(), status: 'growing' as const })),
    ...seeds
      .filter((_, i) => seedDecisions[i] === 'kept')
      .map((s) => ({ ...s, title: s.title.trim(), status: 'seed' as const })),
  ];
}
