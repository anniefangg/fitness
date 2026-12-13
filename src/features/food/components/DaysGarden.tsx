import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { GardenDay } from '@/features/food/domain/summary';
import { useTheme } from '@/theme';

import { fmtLongDate } from '../format';

/**
 * Small marks drawn at one stroke on a 24pt field, in the hand of the tab glyphs. A
 * written day grows one; which one is fixed by the date, so a day always looks the same.
 */
const MARKS: readonly string[] = [
  // sprout
  'M12 21V11M12 13c-4 0-6-2-6-5 4 0 6 2 6 5ZM12 11c0-3 2-5 6-5 0 3-2 5-6 5Z',
  // round flower
  'M12 21v-8M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 18c-1.5 0-3-1-3-2.5',
  // tulip
  'M12 21v-8M8 5c0 5 1.5 8 4 8s4-3 4-8l-2 2-2-3-2 3-2-2Z',
  // mushroom
  'M5 12a7 7 0 0 1 14 0ZM10.5 12v6a1.5 1.5 0 0 0 3 0v-6',
  // grass
  'M6 21c0-5 1-8 2-10M12 21c0-7 0-10 0-14M18 21c0-5-1-8-2-10M9 21c0-3 .5-5 1-6M15 21c0-3-.5-5-1-6',
  // apple
  'M12 8c-4-2-7 1-7 5 0 4 3 8 7 7 4 1 7-3 7-7 0-4-3-7-7-5ZM12 8c0-2 1-4 3-5',
];

const COLUMNS = 7;
const MARK = 26;
const DOT = 4;

/** A small stable number from a day string, to pick its mark and its pen. */
const seed = (day: string) => {
  let h = 0;
  for (let i = 0; i < day.length; i += 1) h = (h * 31 + day.charCodeAt(i)) % 9973;
  return h;
};

type Props = {
  days: readonly GardenDay[];
  today: string;
  onPressDay: (day: string) => void;
};

/**
 * Five weeks as a small garden: a dot for a day with nothing written, a hand-drawn mark
 * for a day with something. Every cell opens its day. Nothing here is a score: a mark
 * says the day was written, never how much.
 */
export function DaysGarden({ days, today, onPressDay }: Props) {
  const t = useTheme();
  // Mostly the one ink, with the felt-tip colours now and then; decoration, not data.
  const pens = [
    t.color.ink,
    t.color.ink,
    t.color.ink,
    t.color.macro.fat,
    t.color.macro.carbs,
    t.color.macro.protein,
  ];
  const rows: GardenDay[][] = [];
  for (let i = 0; i < days.length; i += COLUMNS) rows.push(days.slice(i, i + COLUMNS));

  return (
    <View accessibilityRole="list" style={{ gap: t.space.sm }}>
      {rows.map((row) => (
        <View key={row[0]?.day} style={styles.row}>
          {row.map(({ day, written }) => {
            const n = seed(day);
            const isToday = day === today;
            return (
              <Pressable
                key={day}
                accessibilityRole="button"
                accessibilityLabel={`${isToday ? 'today' : fmtLongDate(day)}, ${
                  written ? 'written' : 'nothing written'
                }`}
                accessibilityHint="opens the day"
                onPress={() => onPressDay(day)}
                style={({ pressed }) => [
                  styles.cell,
                  { height: t.size.row + t.space.sm, opacity: pressed ? 0.6 : 1 },
                ]}
              >
                {written ? (
                  <Svg width={MARK} height={MARK} viewBox="0 0 24 24">
                    <Path
                      d={MARKS[n % MARKS.length]}
                      stroke={pens[(n >> 3) % pens.length]}
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </Svg>
                ) : (
                  <View
                    style={{
                      width: DOT,
                      height: DOT,
                      borderRadius: t.radius.pill,
                      backgroundColor: t.color.inkFaint,
                    }}
                  />
                )}
                {isToday ? (
                  <View
                    style={[
                      styles.today,
                      { width: t.space.md, height: 2, backgroundColor: t.color.ink },
                    ]}
                  />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  today: { position: 'absolute', bottom: 0 },
});
