import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import { useTheme } from '@/theme';

type Props = {
  title: string;
  dayLabel: string;
  kcal: number;
  onPress: () => void;
};

/** One past meal in the "recent" list: title, when, and a quiet kcal figure. */
export function RecentMealRow({ title, dayLabel, kcal, onPress }: Props) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`log ${title} again`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        {
          paddingVertical: t.space.sm + 2,
          borderBottomColor: t.color.line,
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <View style={[styles.fill, { gap: t.space.xs / 2 }]}>
        <Text variant="body">{title}</Text>
        <Text variant="caption" tone="soft">
          {dayLabel}
        </Text>
      </View>
      <Text variant="mono" tone="soft">
        {Math.round(kcal)} kcal
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  fill: { flex: 1 },
});
