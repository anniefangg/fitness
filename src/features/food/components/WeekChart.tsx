import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Rect } from 'react-native-svg';

import { Text } from '@/components';
import { useTheme } from '@/theme';

import type { DaySummary, WeekSummary } from '../domain/types';

const HEIGHT = 112;
const GAP = 8;

type Props = {
  days: DaySummary[]; // 7, oldest first
  target: number; // kcal
};

/** First letter of the weekday for a YYYY-MM-DD day, local noon so DST never shifts it. */
const dayLetter = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'narrow' }).toLowerCase();

/**
 * Seven bars and one hairline. A bar's colour says only whether the day was written on;
 * it never changes above the target line. Empty days are a faint stub, not a gap.
 */
export function WeekChart({ days, target }: Props) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const peak = Math.max(target, ...days.map((d) => d.kcal)) * 1.08 || 1;
  const yOf = (kcal: number) => HEIGHT - (kcal / peak) * HEIGHT;
  const barW = width > 0 ? (width - GAP * (days.length - 1)) / days.length : 0;

  return (
    <View style={{ gap: t.space.xs }}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: HEIGHT }}>
        {width > 0 ? (
          <Svg width={width} height={HEIGHT}>
            {days.map((d, i) => {
              const logged = d.meal_count > 0;
              const h = logged ? Math.max(2, HEIGHT - yOf(d.kcal)) : 2;
              return (
                <Rect
                  key={d.day}
                  x={i * (barW + GAP)}
                  y={HEIGHT - h}
                  width={barW}
                  height={h}
                  rx={2}
                  fill={logged ? t.color.chart.barLogged : t.color.chart.bar}
                />
              );
            })}
            {target > 0 ? (
              <Line
                x1={0}
                x2={width}
                y1={yOf(target)}
                y2={yOf(target)}
                stroke={t.color.chart.target}
                strokeWidth={1}
                opacity={0.6}
              />
            ) : null}
          </Svg>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', gap: GAP }}>
        {days.map((d) => (
          <Text key={d.day} variant="label" tone="faint" style={{ flex: 1, textAlign: 'center' }}>
            {dayLetter(d.day)}
          </Text>
        ))}
      </View>
    </View>
  );
}

const pct = (f: number) => `${Math.round(f * 100)}%`;

/** Three thin stacked segments in the macro hues, with a % under each. */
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
        style={{
          flexDirection: 'row',
          height: 4,
          gap: 2,
          borderRadius: 2,
          overflow: 'hidden',
          backgroundColor: empty ? t.color.paperSunken : 'transparent',
        }}
      >
        {parts.map((p) =>
          p.f > 0 ? (
            <View key={p.key} style={{ flex: p.f, backgroundColor: p.color, borderRadius: 2 }} />
          ) : null,
        )}
      </View>
      <View style={{ flexDirection: 'row', gap: t.space.md }}>
        {parts.map((p) => (
          <View key={p.key} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.xs }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: p.color }} />
            <Text variant="label" tone="faint" style={{ textTransform: 'lowercase' }}>
              {p.key} {empty ? '–' : pct(p.f)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
