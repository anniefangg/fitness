import { View } from 'react-native';

import { Hairline, Text } from '@/components';
import { useTheme } from '@/theme';

import type { Macros } from '../domain/types';
import { fmtPair } from '../format';

type Props = { eaten: Macros; target: Macros };

/**
 * protein / carbs / fat as three small columns, each "62 / 120 g" over a 2pt hairline.
 * The only place on the day's page where the macro hues appear.
 */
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
          style={{ flex: 1, gap: t.space.sm }}
          accessibilityLabel={`${c.key} ${Math.round(c.eaten)} of ${Math.round(c.target)} grams`}
        >
          <Text variant="label" tone="faint">
            {c.key}
          </Text>
          <Text variant="mono" tone="soft">
            {fmtPair(c.eaten, c.target, 'g')}
          </Text>
          <Hairline fill={c.target > 0 ? c.eaten / c.target : 0} color={c.color} />
        </View>
      ))}
    </View>
  );
}
