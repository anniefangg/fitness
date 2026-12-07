import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import { useTheme } from '@/theme';

export type QuickAdd =
  | { kind: 'oil'; amount: 'tsp' }
  | { kind: 'oil'; amount: 'tbsp' }
  | { kind: 'butter'; amount: 'tsp' };

const QUICK: { label: string; add: QuickAdd }[] = [
  { label: '+ oil 1 tsp', add: { kind: 'oil', amount: 'tsp' } },
  { label: '+ oil 1 tbsp', add: { kind: 'oil', amount: 'tbsp' } },
  { label: '+ butter 1 tsp', add: { kind: 'butter', amount: 'tsp' } },
];

type Props = { onQuickAdd: (add: QuickAdd) => void; onAddItem: () => void };

/**
 * The things a photo can't show, as one quiet mono line:
 * "+ oil 1 tsp · + oil 1 tbsp · + butter 1 tsp · + add an item". Each phrase is a 44pt target.
 */
export function QuickAddLine({ onQuickAdd, onAddItem }: Props) {
  const t = useTheme();
  const phrase = (label: string, onPress: () => void, last: boolean) => (
    <View key={label} style={styles.phrase}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [styles.target, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text variant="mono" tone="soft">
          {label}
        </Text>
      </Pressable>
      {last ? null : (
        <Text variant="mono" tone="faint" style={{ marginHorizontal: t.space.xs }}>
          ·
        </Text>
      )}
    </View>
  );
  return (
    <View style={styles.line}>
      {QUICK.map((q) => phrase(q.label, () => onQuickAdd(q.add), false))}
      {phrase('+ add an item', onAddItem, true)}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  phrase: { flexDirection: 'row', alignItems: 'center' },
  target: { minHeight: 44, justifyContent: 'center' },
});
