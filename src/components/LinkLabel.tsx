import { Pressable, type PressableProps, StyleSheet } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  tone?: 'ink' | 'soft' | 'faint' | 'accent';
};

/** A quiet lowercase mono link ("week", "goals", "finish") with a 44pt hit area. */
export function LinkLabel({ label, tone = 'soft', style, ...rest }: Props) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      hitSlop={t.space.sm}
      style={(state) => [
        styles.base,
        { paddingHorizontal: t.space.xs, opacity: state.pressed ? 0.6 : 1 },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <Text variant="label" tone={tone} style={styles.lower}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 44, justifyContent: 'center' },
  lower: { textTransform: 'lowercase' },
});
