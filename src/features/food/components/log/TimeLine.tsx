import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Chip, Text } from '@/components';
import { formatTime } from '@/features/food/domain/day';
import { useTheme } from '@/theme';

type Props = {
  eatenAt: string;
  tz: string;
  onShift: (minutes: number) => void;
  /** Edit mode shows the nudges straight away: the time is the likeliest thing being edited. */
  defaultOpen?: boolean;
};

const STEPS: { label: string; minutes: number }[] = [
  { label: '−1h', minutes: -60 },
  { label: '−5', minutes: -5 },
  { label: '+5', minutes: 5 },
  { label: '+1h', minutes: 60 },
];

/**
 * "eaten at 7:05 am · change": one line of mono 13, soft, with the time in ink;
 * "change" reveals the four nudges as chips.
 */
export function TimeLine({ eatenAt, tz, onShift, defaultOpen = false }: Props) {
  const t = useTheme();
  const [open, setOpen] = useState(defaultOpen);
  const small = { fontSize: t.type.caption.fontSize, lineHeight: t.type.caption.lineHeight };
  const linkLabel = open ? 'done' : 'change';
  return (
    <View style={{ gap: t.space.sm }}>
      <View style={styles.line}>
        <Text variant="mono" tone="soft" style={small}>
          eaten at{' '}
          <Text variant="mono" style={small}>
            {formatTime(eatenAt, tz)}
          </Text>
          <Text variant="mono" tone="faint" style={small}>
            {' · '}
          </Text>
        </Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={linkLabel}
          hitSlop={t.space.sm}
          onPress={() => setOpen((o) => !o)}
          style={({ pressed }) => [
            styles.link,
            { minHeight: t.size.row, opacity: pressed ? 0.6 : 1 },
          ]}
        >
          <Text variant="mono" tone="soft" style={small}>
            {linkLabel}
          </Text>
        </Pressable>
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
  link: { justifyContent: 'center' },
});
