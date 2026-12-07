import { Pressable, StyleSheet, View } from 'react-native';

import { HAIRLINE_HEIGHT, Text } from '@/components';
import { MEAL_TYPES, type MealType } from '@/features/food/domain/types';
import { useTheme } from '@/theme';

type Props = { value: MealType; onChange: (value: MealType) => void };

/**
 * `breakfast · lunch · dinner · snack` on one mono line: the chosen word in ink with a
 * 2pt rule under it, the others soft, a faint dot between. The dot lives inside the
 * preceding word's Pressable so the line never breaks on it. 34 mono-14 characters
 * ≈ 286pt, so it holds on one line at 375pt (327pt column) with room to spare.
 */
export function MealTypeLine({ value, onChange }: Props) {
  const t = useTheme();
  // A word is 20pt of text plus the rule; hitSlop brings each to a 44pt-tall target.
  const slop = (t.size.row - (t.type.mono.lineHeight + t.space.xs / 2 + HAIRLINE_HEIGHT)) / 2;
  return (
    <View style={styles.line} accessibilityRole="radiogroup" accessibilityLabel="meal type">
      {MEAL_TYPES.map((m, i) => {
        const chosen = m === value;
        return (
          <Pressable
            key={m}
            accessibilityRole="radio"
            accessibilityLabel={m}
            accessibilityState={{ checked: chosen }}
            hitSlop={{ top: slop, bottom: slop }}
            onPress={() => onChange(m)}
            style={({ pressed }) => [styles.word, { opacity: pressed ? 0.6 : 1 }]}
          >
            <View>
              <Text variant="mono" tone={chosen ? 'ink' : 'soft'}>
                {m}
              </Text>
              <View
                style={{
                  height: HAIRLINE_HEIGHT,
                  marginTop: t.space.xs / 2,
                  backgroundColor: chosen ? t.color.ink : 'transparent',
                }}
              />
            </View>
            {i < MEAL_TYPES.length - 1 ? (
              <Text
                variant="mono"
                tone="faint"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                {' · '}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'flex-start' },
  word: { flexDirection: 'row', alignItems: 'flex-start' },
});
