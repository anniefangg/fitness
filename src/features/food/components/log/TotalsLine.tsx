import { View } from 'react-native';

import { Text } from '@/components';
import type { Macros } from '@/features/food/domain/types';
import { useTheme } from '@/theme';

const r = (n: number) => Math.round(n).toString();

/** "612 kcal · 34p 58c 22f" in mono. Plain fact, no verdict. */
export function TotalsLine({ totals }: { totals: Macros }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: t.space.sm }}>
      <Text variant="mono">{r(totals.kcal)} kcal</Text>
      <Text variant="mono" tone="faint">
        ·
      </Text>
      <Text variant="mono" style={{ color: t.color.macro.protein }}>
        {r(totals.protein_g)}p
      </Text>
      <Text variant="mono" style={{ color: t.color.macro.carbs }}>
        {r(totals.carbs_g)}c
      </Text>
      <Text variant="mono" style={{ color: t.color.macro.fat }}>
        {r(totals.fat_g)}f
      </Text>
    </View>
  );
}
