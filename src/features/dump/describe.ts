import { formatAmount } from '@/domain';
import type { ProposedGoal } from '@/lib/db';

/** One-line description of a proposed goal, e.g. "habit · 3x a week". */
export function describeGoal(g: ProposedGoal): string {
  switch (g.type) {
    case 'habit':
      return g.cadence ? `habit · ${g.cadence.count}x a week` : 'habit';
    case 'target':
      return g.target_value ? `target · ${formatAmount(g.target_value, g.unit)}` : 'target';
    case 'milestone':
      return 'milestone · once';
    case 'project':
      return 'project · ongoing';
  }
}
