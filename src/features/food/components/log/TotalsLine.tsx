import { Text } from '@/components';
import type { Macros } from '@/features/food/domain/types';
import { fmtKcal, fmtMacros } from '@/features/food/format';

/** "612 · p 34 · c 58 · f 22": a plain fact in one colour of mono, no verdict. */
export const totalsText = (m: Macros) => `${fmtKcal(m.kcal)} · ${fmtMacros(m)}`;

export function TotalsLine({ totals }: { totals: Macros }) {
  return <Text variant="mono">{totalsText(totals)}</Text>;
}
