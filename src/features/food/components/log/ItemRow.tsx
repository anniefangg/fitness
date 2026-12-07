import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '@/components';
import type { DraftItem } from '@/features/food/domain/types';
import { useTheme } from '@/theme';

type Props = {
  item: DraftItem;
  expanded: boolean;
  onPress: () => void;
  children?: ReactNode;
};

const r = (n: number) => Math.round(n).toString();

/**
 * One line of the meal: serif name, italic portion, mono numbers on the right.
 * A low-confidence estimate gets a faint "~" before its kcal, nothing louder.
 */
export function ItemRow({ item, expanded, onPress, children }: Props) {
  const t = useTheme();
  const rough = item.confidence === 'low';
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: t.color.line,
        paddingVertical: t.space.md,
        gap: t.space.sm,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${item.name}, ${r(item.kcal)} calories`}
        onPress={onPress}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: t.space.md,
          minHeight: 44,
          opacity: pressed ? 0.6 : 1,
        })}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="body">{item.name}</Text>
          {item.portion_desc ? (
            <Text variant="caption" tone="soft">
              {item.portion_desc}
            </Text>
          ) : null}
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
            {rough ? (
              <Text variant="mono" tone="faint">
                ~
              </Text>
            ) : null}
            <Text variant="mono">{r(item.kcal)} kcal</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: t.space.xs }}>
            {item.grams != null ? (
              <Text variant="label" tone="faint" style={{ textTransform: 'none' }}>
                {r(item.grams)}g ·
              </Text>
            ) : null}
            <Text variant="label" style={{ color: t.color.macro.protein, textTransform: 'none' }}>
              {r(item.protein_g)}p
            </Text>
            <Text variant="label" style={{ color: t.color.macro.carbs, textTransform: 'none' }}>
              {r(item.carbs_g)}c
            </Text>
            <Text variant="label" style={{ color: t.color.macro.fat, textTransform: 'none' }}>
              {r(item.fat_g)}f
            </Text>
          </View>
        </View>
      </Pressable>
      {expanded ? children : null}
    </View>
  );
}
