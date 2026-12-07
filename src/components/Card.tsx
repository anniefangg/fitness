import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/theme';

export function Card({ style, ...rest }: ViewProps) {
  const t = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: t.color.paperRaised,
          borderColor: t.color.line,
          borderWidth: 1,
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
