import { Pressable, View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

type Props<T extends string> = {
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
  label?: (value: T) => string;
};

export function Chips<T extends string>({ options, value, onChange, label }: Props<T>) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.xs }}>
      {options.map((o) => {
        const on = o === value;
        return (
          <Pressable
            key={o}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o)}
            style={{
              borderRadius: t.radius.pill,
              borderWidth: 1,
              borderColor: on ? t.color.ink : t.color.line,
              backgroundColor: on ? t.color.paperSunken : 'transparent',
              paddingHorizontal: t.space.sm + 2,
              paddingVertical: t.space.xs,
            }}
          >
            <Text variant="label" tone={on ? 'ink' : 'soft'}>
              {label ? label(o) : o}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
