import { Pressable, StyleSheet, View } from 'react-native';

import { Chips, Text } from '@/components';
import { useTheme } from '@/theme';

export const PORTIONS = ['0.5', '0.75', '1', '1.5', '2'] as const;
type Portion = (typeof PORTIONS)[number];

const LABELS: Record<Portion, string> = {
  '0.5': '½',
  '0.75': '¾',
  '1': '1',
  '1.5': '1½',
  '2': '2',
};

/** The three portions worth a tap on the row itself. */
export const INLINE_PORTIONS = ['0.5', '1', '2'] as const satisfies readonly Portion[];

const activeOf = (scale: number) =>
  PORTIONS.find((p) => Math.abs(Number(p) - scale) < 0.01) ?? null;

type Props = { scale: number; onChange: (factor: number) => void };

/** All five portions, relative to the item's base estimate, inside the expanded editor. */
export function PortionChips({ scale, onChange }: Props) {
  return (
    <Chips
      options={PORTIONS}
      value={activeOf(scale)}
      onChange={(p) => onChange(Number(p))}
      label={(p) => LABELS[p]}
    />
  );
}

/** Vertical slop brings a 24pt glyph box to 44pt tall; 6pt a side keeps neighbours apart. */
const SLOP = { top: 10, bottom: 10, left: 6, right: 6 } as const;

/**
 * `½ · 1 · 2` as bare mono text links on a collapsed row: the active one in ink, the
 * others soft, the " · " a faint string at the text's own word spacing (no margins). Each
 * glyph sits in a 24pt box with hitSlop to 36×44, so the three targets sit side by side
 * without sharing a pixel.
 */
export function InlinePortions({ scale, onChange }: Props) {
  const t = useTheme();
  const active = activeOf(scale);
  const box = t.space.lg;
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="portion"
      // The last glyph is centred in its box; pull the row out so "2" sits on the kcal column.
      style={[styles.row, { marginRight: -(box - t.space.sm) / 2 }]}
    >
      {INLINE_PORTIONS.map((p, i) => {
        const chosen = p === active;
        return (
          <View key={p} style={styles.row}>
            {i > 0 ? (
              <Text
                variant="mono"
                tone="faint"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                {' · '}
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={`portion ${LABELS[p]}`}
              accessibilityState={{ checked: chosen }}
              hitSlop={SLOP}
              onPress={() => onChange(Number(p))}
              style={({ pressed }) => [
                styles.link,
                { minWidth: box, minHeight: box, opacity: pressed ? 0.6 : 1 },
              ]}
            >
              <Text variant="mono" tone={chosen ? 'ink' : 'soft'}>
                {LABELS[p]}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  link: { alignItems: 'center', justifyContent: 'center' },
});
