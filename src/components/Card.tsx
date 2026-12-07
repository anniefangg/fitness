import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/theme';

import { STROKE } from './Button';

export function Card({ style, ...rest }: ViewProps) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: t.color.paperRaised,
          borderColor: t.color.line,
          borderWidth: STROKE,
          borderRadius: t.radius.md,
          padding: t.space.md,
          gap: t.space.sm,
        },
        style,
      ]}
      {...rest}
    />
  );
}
