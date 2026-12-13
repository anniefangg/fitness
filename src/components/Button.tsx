import { Pressable, type PressableProps, StyleSheet } from 'react-native';

import { size, useTheme } from '@/theme';

import { Breathing } from './Breathing';
import { Text } from './Text';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  kind?: 'primary' | 'quiet' | 'danger';
  busy?: boolean;
  /**
   * `block` fills its row (the garden's buttons). `pill` hugs its label with 32pt of
   * padding, at least 160 wide and 52 tall: the one primary action, in a flow's bottom
   * bar and on the day page's dock alike (one pill, one height).
   */
  size?: 'block' | 'pill';
};

/** Interactive outlines are drawn at one stroke; row dividers use `Rule` instead. */
export const STROKE = 1;

export function Button({
  label,
  kind = 'primary',
  busy,
  disabled,
  size = 'block',
  style,
  ...rest
}: Props) {
  const t = useTheme();
  const primary = kind === 'primary';
  const off = !!disabled;
  // Filled ink for the primary; everything else is a lilac tile. No outlines.
  const filled = primary && !off;
  const fg = filled
    ? t.color.accentInk
    : off
      ? t.color.inkFaint
      : kind === 'danger'
        ? t.color.danger
        : t.color.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off || !!busy, busy: !!busy }}
      disabled={off || busy}
      style={(state) => [
        styles.base,
        size === 'block'
          ? styles.block
          : { height: t.size.pillH, minWidth: t.size.pillMinW, alignSelf: 'flex-start' },
        {
          borderRadius: t.radius.button,
          paddingHorizontal: size === 'block' ? t.space.lg : t.space.xl,
          backgroundColor: filled ? t.color.accent : t.color.paperRaised,
          opacity: state.pressed ? 0.7 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <Breathing active={!!busy}>
        <Text variant="button" style={{ color: fg }}>
          {label}
        </Text>
      </Breathing>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  block: { minHeight: size.row },
});
