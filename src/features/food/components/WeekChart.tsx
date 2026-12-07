import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { Text } from '@/components';
import { useTheme } from '@/theme';

import type { DaySummary, WeekSummary } from '../domain/types';
import { fmtPct } from '../format';

type Props = {
  days: DaySummary[]; // 7, oldest first
  target: number; // kcal
  today: string;
  onPressDay?: (day: string) => void;
};

const BAR_RADIUS = 2;

/** First letter of the weekday, lowercase; local noon so DST never shifts it. */
const dayLetter = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'narrow' }).toLowerCase();

/**
 * Seven marks on paper. A bar says only that the day was written on; it never changes
 * above the target hairline, which is drawn behind the bars. A blank day is just its
 * letter. Today's letter is in ink. Each column opens that day's page.
 */
export function WeekChart({ days, target, today, onPressDay }: Props) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const height = t.space.xxl * 2 + t.space.md;
  const barW = t.space.lg;
  const col = width > 0 ? width / days.length : 0;
  const peak = Math.max(target, ...days.map((d) => d.kcal)) * 1.08 || 1;
  const yOf = (kcal: number) => height - (kcal / peak) * height;
  const xOf = (i: number) => i * col + (col - barW) / 2;

  return (
    <View style={{ gap: t.space.xs }}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }}>
        {width > 0 ? (
          <Svg width={width} height={height}>
            {target > 0 ? (
              <Line
                x1={xOf(0)}
                x2={xOf(days.length - 1) + barW}
                y1={yOf(target)}
                y2={yOf(target)}
                stroke={t.color.chart.target}
                strokeWidth={1}
                opacity={0.35}
              />
            ) : null}
            {days.map((d, i) => {
              if (d.meal_count === 0) return null;
              const h = Math.max(BAR_RADIUS, height - yOf(d.kcal));
              return (
                <Rect
                  key={d.day}
                  x={xOf(i)}
                  y={height - h}
                  width={barW}
                  height={h}
                  rx={BAR_RADIUS}
                  fill={t.color.chart.barLogged}
                />
              );
            })}
          </Svg>
        ) : null}
        {onPressDay ? (
          <View style={{ position: 'absolute', inset: 0, flexDirection: 'row' }}>
            {days.map((d) => (
              <Pressable
                key={d.day}
                accessibilityRole="button"
                accessibilityLabel={d.day}
                onPress={() => onPressDay(d.day)}
                style={{ flex: 1 }}
              />
            ))}
          </View>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row' }}>
        {days.map((d) => (
          <Text
            key={d.day}
            variant="label"
            tone={d.day === today ? 'ink' : 'faint'}
            style={{ flex: 1, textAlign: 'center' }}
          >
            {dayLetter(d.day)}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** Three thin segments in the macro hues, with a % under each. The week's only colour. */
export function MacroSplit({ split }: { split: WeekSummary['split'] }) {
  const t = useTheme();
  const parts = [
    { key: 'protein', f: split.protein, color: t.color.macro.protein },
    { key: 'carbs', f: split.carbs, color: t.color.macro.carbs },
    { key: 'fat', f: split.fat, color: t.color.macro.fat },
  ];
  const empty = parts.every((p) => p.f <= 0);
  const h = t.space.xs;
  return (
    <View style={{ gap: t.space.sm }}>
      <View
        style={{
          flexDirection: 'row',
          height: h,
          gap: BAR_RADIUS,
          borderRadius: BAR_RADIUS,
          overflow: 'hidden',
          backgroundColor: empty ? t.color.paperSunken : 'transparent',
        }}
      >
        {parts.map((p) =>
          p.f > 0 ? (
            <View
              key={p.key}
              style={{ flex: p.f, backgroundColor: p.color, borderRadius: BAR_RADIUS }}
            />
          ) : null,
        )}
      </View>
      <View style={{ flexDirection: 'row', gap: t.space.md }}>
        {parts.map((p) => (
          <View key={p.key} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.xs }}>
            <View
              style={{ width: h + 2, height: h + 2, borderRadius: h, backgroundColor: p.color }}
            />
            <Text variant="label" tone="faint">
              {p.key} {empty ? '–' : fmtPct(p.f)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
