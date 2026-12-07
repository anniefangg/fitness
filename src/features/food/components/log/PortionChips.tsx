import { Fragment } from 'react';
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

/**
 * `½ · 1 · 2` as bare mono text links on a collapsed row: the active one in ink, the
 * others soft, a faint dot between. No stroke, no fill. Each glyph sits in a small
 * box whose hitSlop brings the touch area to 44pt square.
 */
export function InlinePortions({ scale, onChange }: Props) {
  const t = useTheme();
  const active = activeOf(scale);
  const box = t.space.lg;
  const slop = (t.size.row - box) / 2;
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
          <Fragment key={p}>
            {i > 0 ? (
              <Text
                variant="mono"
                tone="faint"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                style={{ marginHorizontal: t.space.xs / 2 }}
              >
                ·
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="radio"
              accessibilityLabel={`portion ${LABELS[p]}`}
              accessibilityState={{ checked: chosen }}
              hitSlop={slop}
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
          </Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  link: { alignItems: 'center', justifyContent: 'center' },
});
