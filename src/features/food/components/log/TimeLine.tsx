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
 * "eaten at 7:05 am · change": one line of mono 14 (the page body's one mono size; 13 is
 * for bars and docks), soft, with the time in ink. Closed by default in both modes;
 * "change" opens the four nudges as a second line of text links, `−1h · −5 · +5 · +1h`,
 * in the portion grammar (no strokes), and the toggle then reads "keep" (never "done"
 * next to a "save" pill). Each dot is part of the preceding word at word spacing; the
 * targets touch and are 44pt tall through hitSlop. The last link on each line has empty
 * paper to its right, so it is widened to `size.row` (text left-aligned) rather than
 * left at the width of "+1h".
 */
export function TimeLine({ eatenAt, tz, onShift }: Props) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const linkLabel = open ? 'keep' : 'change';
  const slop = (t.size.row - t.type.mono.lineHeight) / 2;
  const last = { minWidth: t.size.row };
  return (
    <View style={{ gap: t.space.sm }}>
      <View style={styles.line}>
        <Text variant="mono" tone="soft">
          eaten at <Text variant="mono">{formatTime(eatenAt, tz)}</Text>
          <Text variant="mono" tone="faint">
            {' · '}
          </Text>
        </Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={linkLabel}
          hitSlop={{ top: slop, bottom: slop }}
          onPress={() => setOpen((o) => !o)}
          style={({ pressed }) => [styles.link, last, { opacity: pressed ? 0.6 : 1 }]}
        >
          <Text variant="mono" tone="soft">
            {linkLabel}
          </Text>
        </Pressable>
      </View>
      {open ? (
        <View style={styles.line} accessibilityLabel="nudge the time">
          {STEPS.map((s, i) => {
            const isLast = i === STEPS.length - 1;
            return (
              <Pressable
                key={s.label}
                accessibilityRole="button"
                accessibilityLabel={`${s.minutes > 0 ? 'later' : 'earlier'} by ${Math.abs(s.minutes)} minutes`}
                hitSlop={{ top: slop, bottom: slop }}
                onPress={() => onShift(s.minutes)}
                style={({ pressed }) => [
                  styles.link,
                  isLast ? last : null,
                  { opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <Text variant="mono" tone="soft">
                  {s.label}
                  {isLast ? null : (
                    <Text
                      variant="mono"
                      tone="faint"
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                    >
                      {' · '}
                    </Text>
                  )}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  link: { justifyContent: 'center', alignItems: 'flex-start' },
});
