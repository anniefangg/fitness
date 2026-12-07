import { Text as RNText, type TextProps } from 'react-native';

import { type TypeVariant, useTheme } from '@/theme';

import { useVoice } from './Voice';

type Props = TextProps & {
  variant?: TypeVariant;
  tone?: 'ink' | 'soft' | 'faint' | 'accent' | 'danger';
};

export function Text({ variant = 'body', tone = 'ink', style, ...rest }: Props) {
  const t = useTheme();
  const { labelCase } = useVoice();
  const color = {
    ink: t.color.ink,
    soft: t.color.inkSoft,
    faint: t.color.inkFaint,
    accent: t.color.accent,
    danger: t.color.danger,
  }[tone];
  // Labels take their case from the surrounding Voice; an explicit style still wins.
  const casing =
    variant === 'label'
      ? { textTransform: labelCase === 'lower' ? ('lowercase' as const) : ('uppercase' as const) }
      : null;
  return <RNText style={[t.type[variant], { color }, casing, style]} {...rest} />;
}
