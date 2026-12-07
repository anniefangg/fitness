import { Text as RNText, type TextProps } from 'react-native';

import { type TypeVariant, useTheme } from '@/theme';

type Props = TextProps & {
  variant?: TypeVariant;
  tone?: 'ink' | 'soft' | 'faint' | 'accent' | 'danger';
};

export function Text({ variant = 'body', tone = 'ink', style, ...rest }: Props) {
  const t = useTheme();
  const color = {
    ink: t.color.ink,
    soft: t.color.inkSoft,
    faint: t.color.inkFaint,
    accent: t.color.accent,
    danger: t.color.danger,
  }[tone];
  const upper = variant === 'label' ? { textTransform: 'uppercase' as const } : null;
  return <RNText style={[t.type[variant], { color }, upper, style]} {...rest} />;
}
