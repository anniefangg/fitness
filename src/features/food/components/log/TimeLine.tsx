import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip, LinkLabel, Text } from '@/components';
import { formatTime } from '@/features/food/domain/day';
import { useTheme } from '@/theme';

type Props = { eatenAt: string; tz: string; onShift: (minutes: number) => void };

const STEPS: { label: string; minutes: number }[] = [
  { label: '−1h', minutes: -60 },
  { label: '−5', minutes: -5 },
  { label: '+5', minutes: 5 },
  { label: '+1h', minutes: 60 },
];

/** "eaten at 7:05 am · change"; change reveals the four nudges as chips. */
export function TimeLine({ eatenAt, tz, onShift }: Props) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: t.space.sm }}>
      <View style={styles.line}>
        <Text variant="caption" tone="soft">
          eaten at <Text variant="mono">{formatTime(eatenAt, tz)}</Text>
        </Text>
        <Text variant="caption" tone="faint" style={{ marginHorizontal: t.space.xs }}>
          ·
        </Text>
        <LinkLabel label={open ? 'done' : 'change'} onPress={() => setOpen((o) => !o)} />
      </View>
      {open ? (
        <View style={[styles.line, { gap: t.space.sm }]}>
          {STEPS.map((s) => (
            <Chip
              key={s.label}
              label={s.label}
              accessibilityLabel={`${s.minutes > 0 ? 'later' : 'earlier'} by ${Math.abs(s.minutes)} minutes`}
              onPress={() => onShift(s.minutes)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
});
