import { Pressable, type PressableProps, StyleSheet } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  /** `soft` by default; never faint (2.4:1 in light). Faint ink is for decoration only. */
  tone?: 'ink' | 'soft' | 'accent';
};

/** A quiet lowercase mono link ("week", "targets", "finish") with a 44pt hit area. */
export function LinkLabel({ label, tone = 'soft', style, ...rest }: Props) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      hitSlop={t.space.sm}
      style={(state) => [
        styles.base,
        { minHeight: t.size.row, paddingHorizontal: t.space.xs, opacity: state.pressed ? 0.6 : 1 },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <Text variant="label" tone={tone}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { justifyContent: 'center' },
});
