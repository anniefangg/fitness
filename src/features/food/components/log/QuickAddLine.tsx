import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import { useTheme } from '@/theme';

export type QuickAdd =
  | { kind: 'oil'; amount: 'tsp' }
  | { kind: 'oil'; amount: 'tbsp' }
  | { kind: 'butter'; amount: 'tsp' };

type Quick = { label: string; spoken: string; add: QuickAdd };

/**
 * One line, one "+": `+ oil 1 tsp · 1 tbsp · butter 1 tsp` is 35 mono-14 characters
 * (≈294pt), so it holds at 375pt. Each phrase is its own target.
 */
const QUICK: Quick[] = [
  { label: '+ oil 1 tsp', spoken: 'add oil, one teaspoon', add: { kind: 'oil', amount: 'tsp' } },
  { label: '1 tbsp', spoken: 'add oil, one tablespoon', add: { kind: 'oil', amount: 'tbsp' } },
  {
    label: 'butter 1 tsp',
    spoken: 'add butter, one teaspoon',
    add: { kind: 'butter', amount: 'tsp' },
  },
];

type Props = { onQuickAdd: (add: QuickAdd) => void; onAddItem: () => void };

/**
 * The things a photo can't show, as two quiet mono lines: the three quick adds on one,
 * "+ something else" beneath. The dot is part of the preceding phrase at word spacing,
 * so it can never be orphaned; targets are the line's own height with hitSlop to 44,
 * so the two lines sit at body rhythm.
 */
export function QuickAddLine({ onQuickAdd, onAddItem }: Props) {
  const t = useTheme();
  const slop = (t.size.row - t.type.mono.lineHeight) / 2;
  const phrase = (label: string, spoken: string, onPress: () => void, last: boolean) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={spoken}
      hitSlop={{ top: slop, bottom: slop }}
      onPress={onPress}
      style={({ pressed }) => [styles.target, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Text variant="mono" tone="soft">
        {label}
        {last ? null : (
          <Text
            variant="mono"
            tone="faint"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {' · '}
          </Text>
        )}
      </Text>
    </Pressable>
  );
  return (
    <View style={{ gap: t.space.sm }}>
      <View style={styles.line}>
        {QUICK.map((q, i) =>
          phrase(q.label, q.spoken, () => onQuickAdd(q.add), i === QUICK.length - 1),
        )}
      </View>
      <View style={styles.line}>
        {phrase('+ something else', 'add something else', onAddItem, true)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  target: { justifyContent: 'center' },
});
