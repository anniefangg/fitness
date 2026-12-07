import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import { useTheme } from '@/theme';

export type QuickAdd =
  | { kind: 'oil'; amount: 'tsp' }
  | { kind: 'oil'; amount: 'tbsp' }
  | { kind: 'butter'; amount: 'tsp' };

type Quick = { label: string; add: QuickAdd };

/**
 * The three quick adds measure 361pt of mono 14 in a row, so they never fit a 327pt
 * column; rather than let the line wrap wherever it likes, the oils share a line and
 * butter takes the next. A dot only ever sits between phrases on the same line.
 */
const QUICK: Quick[][] = [
  [
    { label: '+ oil 1 tsp', add: { kind: 'oil', amount: 'tsp' } },
    { label: '+ oil 1 tbsp', add: { kind: 'oil', amount: 'tbsp' } },
  ],
  [{ label: '+ butter 1 tsp', add: { kind: 'butter', amount: 'tsp' } }],
];

type Props = { onQuickAdd: (add: QuickAdd) => void; onAddItem: () => void };

/**
 * The things a photo can't show, as quiet mono phrases: "+ oil 1 tsp · + oil 1 tbsp",
 * "+ butter 1 tsp", then "+ add an item" on its own line. The dot lives inside the
 * preceding phrase's Pressable, so it can never be orphaned from its phrase. Targets
 * are 36pt tall with hitSlop to 44, so the lines keep body rhythm.
 */
export function QuickAddLine({ onQuickAdd, onAddItem }: Props) {
  const t = useTheme();
  const height = t.size.row - t.space.sm;
  const slop = (t.size.row - height) / 2;
  const phrase = (label: string, onPress: () => void, last: boolean) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={{ top: slop, bottom: slop }}
      onPress={onPress}
      style={({ pressed }) => [styles.target, { minHeight: height, opacity: pressed ? 0.6 : 1 }]}
    >
      <Text variant="mono" tone="soft">
        {label}
        {last ? null : (
          <Text variant="mono" tone="faint">
            {' · '}
          </Text>
        )}
      </Text>
    </Pressable>
  );
  return (
    <View>
      {QUICK.map((row, r) => (
        <View key={r} style={styles.line}>
          {row.map((q, i) => phrase(q.label, () => onQuickAdd(q.add), i === row.length - 1))}
        </View>
      ))}
      <View style={styles.line}>{phrase('+ add an item', onAddItem, true)}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  target: { justifyContent: 'center' },
});
