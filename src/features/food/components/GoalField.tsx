import { View } from 'react-native';

import { Text, TextField } from '@/components';
import { useTheme } from '@/theme';

type Props = {
  label: string;
  unit: 'kcal' | 'g';
  value: string;
  onChange: (value: string) => void;
};

/** One target: lowercase label, a numeric field, and its unit in mono. */
export function GoalField({ label, unit, value, onChange }: Props) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.md }}>
      <Text variant="label" tone="soft" style={{ width: 72, textTransform: 'lowercase' }}>
        {label}
      </Text>
      <TextField
        value={value}
        onChangeText={(v) => onChange(v.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={5}
        accessibilityLabel={`${label} target in ${unit}`}
        style={{ flex: 1, textAlign: 'right', fontFamily: t.type.mono.fontFamily }}
      />
      <Text variant="mono" tone="faint" style={{ width: 40 }}>
        {unit}
      </Text>
    </View>
  );
}
