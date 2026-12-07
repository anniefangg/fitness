import { type ReactNode } from 'react';
import { Pressable, type PressableProps, StyleSheet, View, type ViewProps } from 'react-native';

import { size, useTheme } from '@/theme';

import { STROKE } from './Button';
import { Text } from './Text';

type ChipProps = Omit<PressableProps, 'children'> & {
  label: string;
  selected?: boolean;
  /** `md` is 44pt tall (every choice chip). `sm` is a 32pt pill for inline portion chips. */
  size?: 'md' | 'sm';
};

/**
 * The one chip: mono label in the section's voice, hairline stroke, 44pt tall.
 * Selected is an ink stroke on sunken paper; unselected is a quiet outline.
 */
export function Chip({
  label,
  selected = false,
  size = 'md',
  disabled,
  style,
  ...rest
}: ChipProps) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled: !!disabled }}
      disabled={disabled}
      style={(state) => [
        styles.chip,
        size === 'md' ? styles.md : styles.sm,
        {
          borderRadius: t.radius.pill,
          borderColor: selected ? t.color.ink : t.color.line,
          backgroundColor: selected ? t.color.paperSunken : 'transparent',
          paddingHorizontal: size === 'md' ? t.space.md : t.space.sm + t.space.xs,
          opacity: disabled ? 0.4 : state.pressed ? 0.6 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}
    >
      <Text variant="label" tone={selected ? 'ink' : 'soft'}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Chips in a row that wraps, 8pt apart. */
export function ChipRow({ children, style, ...rest }: ViewProps & { children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.row, { gap: t.space.sm }, style]} {...rest}>
      {children}
    </View>
  );
}

type ChipsProps<T extends string> = {
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
  label?: (value: T) => string;
  size?: ChipProps['size'];
};

/** A single-choice row of `Chip`s over a list of string options. */
export function Chips<T extends string>({ options, value, onChange, label, size }: ChipsProps<T>) {
  return (
    <ChipRow>
      {options.map((o) => (
        <Chip
          key={o}
          label={label ? label(o) : o}
          selected={o === value}
          size={size}
          onPress={() => onChange(o)}
        />
      ))}
    </ChipRow>
  );
}

const styles = StyleSheet.create({
  chip: { borderWidth: STROKE, alignItems: 'center', justifyContent: 'center' },
  md: { minHeight: size.row },
  sm: { minHeight: size.chipSm },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
});
