import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import type { DraftItem } from '@/features/food/domain/types';
import { fmtG, fmtKcal, fmtMacros } from '@/features/food/format';
import { useTheme } from '@/theme';

import { InlinePortions } from './PortionChips';

type Props = {
  item: DraftItem;
  expanded: boolean;
  onPress: () => void;
  /** Inline ½ · 1 · 2 on the collapsed row; omitted for items with nothing to scale from. */
  onScale?: (factor: number) => void;
  children?: ReactNode;
};

const r = (n: number) => Math.round(n).toString();

/** "150 g · p 46 · c 0 · f 5": one muted mono line, no hues. */
export const macroLine = (item: DraftItem) =>
  item.grams != null ? `${fmtG(item.grams)} · ${fmtMacros(item)}` : fmtMacros(item);

/**
 * One line of the meal: serif name, italic portion, bare kcal on the right in mono,
 * the macro line under it, and the portion pills under that. A low-confidence
 * estimate gets a faint "~" before its kcal, nothing louder.
 */
export function ItemRow({ item, expanded, onPress, onScale, children }: Props) {
  const t = useTheme();
  const rough = item.confidence === 'low';
  return (
    <View
      style={{
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: t.color.line,
        paddingVertical: t.space.md,
        gap: t.space.sm,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${item.name || 'unnamed item'}, ${r(item.kcal)} calories`}
        accessibilityHint="opens the editor for this item"
        onPress={onPress}
        style={({ pressed }) => [styles.head, { gap: t.space.md, opacity: pressed ? 0.6 : 1 }]}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="body" numberOfLines={2}>
            {item.name || 'something'}
          </Text>
          {item.portion_desc ? (
            <Text variant="caption" tone="soft">
              {item.portion_desc}
            </Text>
          ) : null}
        </View>
        <View style={{ alignItems: 'flex-end', gap: 2 }}>
          <Text variant="mono">
            {rough ? (
              <Text variant="mono" tone="faint">
                ~
              </Text>
            ) : null}
            {fmtKcal(item.kcal)}
          </Text>
          <Text variant="mono" tone="soft">
            {macroLine(item)}
          </Text>
        </View>
      </Pressable>
      {onScale && !expanded ? (
        <View style={{ alignSelf: 'flex-end' }}>
          <InlinePortions scale={item.scale} onChange={onScale} />
        </View>
      ) : null}
      {expanded ? children : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'flex-start', minHeight: 44 },
});
