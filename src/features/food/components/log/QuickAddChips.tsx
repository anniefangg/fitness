import { Pressable, View } from 'react-native';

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

/** The things a photo can't show: cooking fat, and anything else missing. */
export function QuickAddChips({ onQuickAdd, onAddItem }: Props) {
  const t = useTheme();
  const chip = {
    borderRadius: t.radius.pill,
    borderWidth: 1,
    borderColor: t.color.line,
    paddingHorizontal: t.space.sm + 2,
    paddingVertical: t.space.xs,
    minHeight: 44,
    justifyContent: 'center' as const,
  };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.xs }}>
      {QUICK.map((q) => (
        <Pressable
          key={q.label}
          accessibilityRole="button"
          onPress={() => onQuickAdd(q.add)}
          style={({ pressed }) => [chip, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Text variant="label" tone="soft">
            {q.label}
          </Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={onAddItem}
        style={({ pressed }) => [chip, { borderStyle: 'dashed', opacity: pressed ? 0.6 : 1 }]}
      >
        <Text variant="label" tone="soft">
          + add an item
        </Text>
      </Pressable>
    </View>
  );
}
