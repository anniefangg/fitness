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
 * One item of the meal, in two lines. Line 1: the name in serif, full width, and the
 * bare kcal in mono on the right (a low-confidence estimate gets a faint "~" before it,
 * nothing louder). Line 2: the macro line in soft mono on the left and `½ · 1 · 2` as
 * text links on the right. The portion description lives in the expanded editor.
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
        gap: t.space.xs,
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${item.name || 'unnamed item'}, ${r(item.kcal)} calories`}
        accessibilityHint="opens the editor for this item"
        hitSlop={{ top: t.space.md, bottom: t.space.xs }}
        onPress={onPress}
        style={({ pressed }) => [styles.head, { gap: t.space.md, opacity: pressed ? 0.6 : 1 }]}
      >
        <Text variant="body" numberOfLines={2} style={styles.name}>
          {item.name || 'something'}
        </Text>
        <Text variant="mono">
          {rough ? (
            <Text variant="mono" tone="faint">
              ~
            </Text>
          ) : null}
          {fmtKcal(item.kcal)}
        </Text>
      </Pressable>
      <View style={[styles.second, { gap: t.space.sm, minHeight: t.space.lg }]}>
        <Text variant="mono" tone="soft" numberOfLines={1} style={styles.macros}>
          {macroLine(item)}
        </Text>
        {onScale && !expanded ? <InlinePortions scale={item.scale} onChange={onScale} /> : null}
      </View>
      {expanded ? children : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'baseline' },
  name: { flex: 1 },
  second: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  macros: { flexShrink: 1 },
});
