import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import { formatTime } from '@/features/food/domain/day';
import { useTheme } from '@/theme';

type Props = {
  eatenAt: string;
  tz: string;
  onShift: (minutes: number) => void;
};

const STEPS: { label: string; minutes: number }[] = [
  { label: '−1h', minutes: -60 },
  { label: '−5', minutes: -5 },
  { label: '+5', minutes: 5 },
  { label: '+1h', minutes: 60 },
];

/**
 * "eaten at 7:05 am · change": one line of mono 13, soft, with the time in ink. Closed
 * by default in both modes; "change" opens the four nudges as a second line of text
 * links, `−1h · −5 · +5 · +1h`, in the portion grammar (no strokes), and the toggle
 * then reads "keep" (never "done" next to a "save" pill). Each dot is part of the
 * preceding word at word spacing; the targets touch and are 44pt tall through hitSlop.
 */
export function TimeLine({ eatenAt, tz, onShift }: Props) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const linkLabel = open ? 'keep' : 'change';
  const slop = (t.size.row - t.type.link.lineHeight) / 2;
  return (
    <View style={{ gap: t.space.sm }}>
      <View style={styles.line}>
        <Text variant="link" tone="soft">
          eaten at <Text variant="link">{formatTime(eatenAt, tz)}</Text>
          <Text variant="link" tone="faint">
            {' · '}
          </Text>
        </Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={linkLabel}
          hitSlop={{ top: slop, bottom: slop }}
          onPress={() => setOpen((o) => !o)}
          style={({ pressed }) => [styles.link, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Text variant="link" tone="soft">
            {linkLabel}
          </Text>
        </Pressable>
      </View>
      {open ? (
        <View style={styles.line} accessibilityLabel="nudge the time">
          {STEPS.map((s, i) => (
            <Pressable
              key={s.label}
              accessibilityRole="button"
              accessibilityLabel={`${s.minutes > 0 ? 'later' : 'earlier'} by ${Math.abs(s.minutes)} minutes`}
              hitSlop={{ top: slop, bottom: slop }}
              onPress={() => onShift(s.minutes)}
              style={({ pressed }) => [styles.link, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Text variant="link" tone="soft">
                {s.label}
                {i < STEPS.length - 1 ? (
                  <Text
                    variant="link"
                    tone="faint"
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                  >
                    {' · '}
                  </Text>
                ) : null}
              </Text>
            </Pressable>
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
