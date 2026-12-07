import { View } from 'react-native';

import { Hairline, Text } from '@/components';
import { useTheme } from '@/theme';

import type { Macros } from '../domain/types';

type Props = { eaten: Macros; target: Macros };

const grams = (n: number) => Math.round(n).toLocaleString('en-GB');

/** protein / carbs / fat as three small columns, each "82 / 120 g" over a 2px bar. */
export function MacroRow({ eaten, target }: Props) {
  const t = useTheme();
  const cols = [
    {
      key: 'protein',
      eaten: eaten.protein_g,
      target: target.protein_g,
      color: t.color.macro.protein,
    },
    { key: 'carbs', eaten: eaten.carbs_g, target: target.carbs_g, color: t.color.macro.carbs },
    { key: 'fat', eaten: eaten.fat_g, target: target.fat_g, color: t.color.macro.fat },
  ];
  return (
    <View style={{ flexDirection: 'row', gap: t.space.md }}>
      {cols.map((c) => (
        <View
          key={c.key}
          style={{ flex: 1, gap: t.space.xs + 2 }}
          accessibilityLabel={`${c.key} ${grams(c.eaten)} of ${grams(c.target)} grams`}
        >
          <Text variant="label" tone="faint" style={{ textTransform: 'lowercase' }}>
            {c.key}
          </Text>
          <Text variant="mono" tone="soft">
            {grams(c.eaten)} / {grams(c.target)} g
          </Text>
          <Hairline fill={c.target > 0 ? c.eaten / c.target : 0} color={c.color} />
        </View>
      ))}
    </View>
  );
}
