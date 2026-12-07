import { TextInput, type TextInputProps } from 'react-native';

import { useTheme } from '@/theme';

import { STROKE } from './Button';

export function TextField({ style, multiline, ...rest }: TextInputProps) {
  const t = useTheme();
  // A fixed lineHeight on a single-line iOS TextInput pushes the text down and
  // clips descenders, so single-line fields use a min height instead.
  const { lineHeight, ...body } = t.type.body;
  return (
    <TextInput
      placeholderTextColor={t.color.inkFaint}
      multiline={multiline}
      style={[
        multiline ? t.type.body : body,
        {
          color: t.color.ink,
          backgroundColor: t.color.paperRaised,
          borderColor: t.color.line,
          borderWidth: STROKE,
          borderRadius: t.radius.md,
          paddingHorizontal: t.space.md,
          paddingVertical: t.space.sm + 2,
          minHeight: lineHeight + (t.space.sm + 2) * 2,
        },
        style,
      ]}
      {...rest}
    />
  );
}
