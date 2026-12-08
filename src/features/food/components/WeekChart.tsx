import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import { HAIRLINE_HEIGHT, Rule, Text } from '@/components';
import { useTheme } from '@/theme';

import type { DaySummary, WeekSummary } from '../domain/types';
import { fmtKcal, fmtLongDate, fmtPct } from '../format';

type Props = {
  days: DaySummary[]; // 7, oldest first
  target: number; // kcal
  today: string;
  onPressDay?: (day: string) => void;
};

/** First letter of the weekday, lowercase; local noon so DST never shifts it. */
const dayLetter = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'narrow' }).toLowerCase();

/** What VoiceOver says for a column: "saturday 5 december, 2,151 kcal". */
const dayLabel = (d: DaySummary) =>
  d.meal_count > 0 ? `${fmtLongDate(d.day)}, ${fmtKcal(d.kcal)} kcal` : fmtLongDate(d.day);

/**
 * A bar standing on the baseline: square at the foot, two arcs at the top. `h` is at
 * least `w`, so the shortest bar is a half-circle on the line, never a floating pill.
 */
const barPath = (x: number, top: number, w: number, bottom: number) => {
  const r = w / 2;
  return [
    `M ${x} ${bottom}`,
    `L ${x} ${top + r}`,
    `A ${r} ${r} 0 0 1 ${x + w} ${top + r}`,
    `L ${x + w} ${bottom}`,
    'Z',
  ].join(' ');
};

/**
 * Seven strokes on paper, each standing on the baseline Rule. A bar says only that the
 * day was written on; it never changes above the target hairline, which is drawn behind
 * the bars across the full width. A blank day is just its letter. Under each letter the
 * day's kcal, said once (the figure above is an average, not a repeat); blank when
 * nothing was written. Today's bar and letter are in ink, the other letters `soft`: they
 * are the links. The columns and the 44pt-tall letter blocks both open that day's page;
 * only the letter blocks are read aloud, so a day is one stop, not two.
 */
export function WeekChart({ days, target, today, onPressDay }: Props) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const height = t.size.chartH;
  const barW = t.size.chartBar;
  const col = width > 0 ? width / days.length : 0;
  const peak = Math.max(target, ...days.map((d) => d.kcal)) * 1.08 || 1;
  const yOf = (kcal: number) => height - (kcal / peak) * height;
  const xOf = (i: number) => i * col + (col - barW) / 2;

  return (
    <View>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
        {width > 0 ? (
          <Svg width={width} height={height}>
            {target > 0 ? (
              <Line
                x1={0}
                x2={width}
                y1={yOf(target)}
                y2={yOf(target)}
                stroke={t.color.chart.target}
                strokeWidth={1}
                opacity={0.35}
              />
            ) : null}
            {days.map((d, i) => {
              if (d.meal_count === 0) return null;
              const h = Math.max(barW, height - yOf(d.kcal));
              return (
                <Path
                  key={d.day}
                  d={barPath(xOf(i), height - h, barW, height)}
                  fill={d.day === today ? t.color.inkSoft : t.color.chart.barLogged}
                />
              );
            })}
          </Svg>
        ) : null}
        {onPressDay ? (
          // The tall targets for the thumb only: the letter row is the one path a screen
          // reader walks, so each day is said once, not twice.
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{ position: 'absolute', inset: 0, flexDirection: 'row' }}
          >
            {days.map((d) => (
              <Pressable
                key={d.day}
                accessibilityRole="button"
                accessibilityLabel={dayLabel(d)}
                onPress={() => onPressDay(d.day)}
                style={{ flex: 1 }}
              />
            ))}
          </View>
        ) : null}
      </View>
      <Rule />
      <View style={{ flexDirection: 'row' }}>
        {days.map((d) => {
          const isToday = d.day === today;
          const column = (
            <View style={{ alignItems: 'center', paddingTop: t.space.sm }}>
              <Text variant="label" tone={isToday ? 'ink' : 'soft'}>
                {dayLetter(d.day)}
              </Text>
              {/* The subordinate line under its letter, in the link face: "2,151" sits inside a 49pt column. */}
              <Text variant="link" tone="soft" numberOfLines={1}>
                {d.meal_count > 0 ? fmtKcal(d.kcal) : ' '}
              </Text>
            </View>
          );
          return onPressDay ? (
            <Pressable
              key={d.day}
              accessibilityRole="button"
              accessibilityLabel={dayLabel(d)}
              onPress={() => onPressDay(d.day)}
              style={({ pressed }) => ({
                flex: 1,
                minHeight: t.size.row,
                justifyContent: 'center',
                opacity: pressed ? 0.6 : 1,
              })}
            >
              {column}
            </Pressable>
          ) : (
            <View key={d.day} style={{ flex: 1, minHeight: t.size.row, justifyContent: 'center' }}>
              {column}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/**
 * The week's macro split as a 2pt hairline stack in the three hues (the same weight as
 * the day page's macro row), with one legend line: "protein 23% · carbs 41% · fat 36%".
 */
export function MacroSplit({ split }: { split: WeekSummary['split'] }) {
  const t = useTheme();
  const parts = [
    { key: 'protein', f: split.protein, color: t.color.macro.protein },
    { key: 'carbs', f: split.carbs, color: t.color.macro.carbs },
    { key: 'fat', f: split.fat, color: t.color.macro.fat },
  ];
  const empty = parts.every((p) => p.f <= 0);
  return (
    <View style={{ gap: t.space.sm }}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ flexDirection: 'row', height: HAIRLINE_HEIGHT, gap: t.space.xs }}
      >
        {empty ? (
          <View style={{ flex: 1, borderRadius: HAIRLINE_HEIGHT, backgroundColor: t.color.line }} />
        ) : (
          parts.map((p) =>
            p.f > 0 ? (
              <View
                key={p.key}
                style={{ flex: p.f, borderRadius: HAIRLINE_HEIGHT, backgroundColor: p.color }}
              />
            ) : null,
          )
        )}
      </View>
      <Text variant="label" tone="soft" numberOfLines={1}>
        {parts.map((p) => `${p.key} ${empty ? '–' : fmtPct(p.f)}`).join(' · ')}
      </Text>
    </View>
  );
}
