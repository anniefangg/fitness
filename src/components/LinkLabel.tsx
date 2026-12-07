import { Pressable, type PressableProps, StyleSheet } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  /** `soft` by default; `ink` for the one link that matters most on a row. */
  tone?: 'ink' | 'soft' | 'accent';
  /**
   * Draw the " ·" separator as part of this label, in faint ink at the text's own word
   * spacing. `LinkRow` sets it on every link but the last; the next label's 4pt padding
   * and this one's make up the word space after the dot.
   */
  trailingDot?: boolean;
  /**
   * The last link in a line ("week" in "today · week", "+1h" after the steppers) has paper
   * to its right, so it takes at least `size.row` of width; the text stays on its left
   * edge so the word spacing before it is unchanged. `LinkRow` sets it.
   */
  lastInRow?: boolean;
};

/**
 * A quiet lowercase mono link ("week", "targets", "finish", "change"): one face (mono 13)
 * on every page, a 44pt-tall hit area, 4pt of horizontal padding and no horizontal slop,
 * so adjacent links in a row may touch but never overlap.
 */
export function LinkLabel({
  label,
  tone = 'soft',
  trailingDot = false,
  lastInRow = false,
  style,
  ...rest
}: Props) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      hitSlop={{ top: t.space.sm, bottom: t.space.sm, left: 0, right: 0 }}
      style={(state) => [
        styles.base,
        {
          minHeight: t.size.row,
          minWidth: lastInRow ? t.size.row : undefined,
          paddingHorizontal: t.space.xs,
          opacity: state.pressed ? 0.6 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <Text variant="link" tone={tone}>
        {label}
        {trailingDot ? (
          <Text
            variant="link"
            tone="faint"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {' ·'}
          </Text>
        ) : null}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { justifyContent: 'center' },
});
