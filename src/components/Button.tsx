import { ActivityIndicator, Pressable, type PressableProps, StyleSheet } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  kind?: 'primary' | 'quiet' | 'danger';
  busy?: boolean;
};

export function Button({ label, kind = 'primary', busy, disabled, style, ...rest }: Props) {
  const t = useTheme();
  const primary = kind === 'primary';
  const fg = primary ? t.color.accentInk : kind === 'danger' ? t.color.danger : t.color.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || busy}
      style={(state) => [
        styles.base,
        {
          borderRadius: t.radius.pill,
          paddingHorizontal: t.space.lg,
          backgroundColor: primary ? t.color.accent : 'transparent',
          borderColor: primary ? t.color.accent : t.color.line,
          opacity: disabled ? 0.4 : state.pressed ? 0.7 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      {busy ? (
        <ActivityIndicator color={fg} />
      ) : (
        <Text variant="label" style={{ color: fg }}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
});
