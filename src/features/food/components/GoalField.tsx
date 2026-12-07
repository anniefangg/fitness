import { useState } from 'react';
import { View } from 'react-native';

import { Text, TextField } from '@/components';
import { useTheme } from '@/theme';

import { fmtKcal } from '../format';

type Props = {
  label: string;
  unit: 'kcal' | 'g';
  value: string;
  onChange: (value: string) => void;
};

/** The label column: wide enough for "protein", so every field shares one left edge. */
export const LABEL_COLUMN = 88;

/**
 * One target: lowercase label, a numeric field, and its unit in mono. The field shows
 * "1,900" at rest and bare digits while editing; focusing selects the whole number.
 */
export function GoalField({ label, unit, value, onChange }: Props) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const shown = focused || value === '' ? value : fmtKcal(Number(value));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.md }}>
      <Text variant="label" tone="soft" style={{ width: LABEL_COLUMN, flexShrink: 0 }}>
        {label}
      </Text>
      <TextField
        value={shown}
        onChangeText={(v) => onChange(v.replace(/[^0-9]/g, ''))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        selectTextOnFocus
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={5}
        accessibilityLabel={`${label} target in ${unit}`}
        // minWidth 0: on web an input's own minimum width would otherwise push the row out.
        style={{ flex: 1, minWidth: 0, textAlign: 'right', fontFamily: t.type.mono.fontFamily }}
      />
      <Text variant="mono" tone="faint" style={{ width: t.space.xxl, flexShrink: 0 }}>
        {unit}
      </Text>
    </View>
  );
}
