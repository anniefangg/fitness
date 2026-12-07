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
   * padding, at least 160 wide and 52 tall: the one primary action in a flow's bottom bar.
   * `compact` is the same pill at 48 tall, for the day page's "+ log a meal".
   */
  size?: 'block' | 'pill' | 'compact';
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
  // A disabled primary is an outlined pill with faint text, never a faded slab.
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
          : size === 'pill'
            ? { height: t.size.pillH, minWidth: t.size.pillMinW, alignSelf: 'flex-start' }
            : { height: t.size.compactPillH, minWidth: t.size.pillMinW, alignSelf: 'flex-start' },
        {
          borderRadius: t.radius.pill,
          paddingHorizontal: size === 'block' ? t.space.lg : t.space.xl,
          backgroundColor: filled ? t.color.accent : 'transparent',
          borderColor: filled ? t.color.accent : t.color.line,
          opacity: state.pressed ? 0.7 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <Breathing active={!!busy}>
        <Text variant="label" style={{ color: fg }}>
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
    borderWidth: STROKE,
  },
  block: { minHeight: size.row },
});
