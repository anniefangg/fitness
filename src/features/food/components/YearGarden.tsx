import { type ComponentRef, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { Text } from '@/components';
import { cellAt, daySeed, plantFor, type YearDay } from '@/features/food/domain/garden';
import { useTheme } from '@/theme';

import { fmtLongDate } from '../format';
import { PLANTS } from './gardenPlants';

/** Cells per row. Fifteen keeps a year to about twenty-five rows on a phone. */
export const GARDEN_COLUMNS = 15;
/** The plants are drawn on a 24-unit field and fill a little more than their cell. */
const FIELD = 24;
const OVERGROW = 1.12;
const DOT_R = 1.1;

type Props = {
  days: readonly YearDay[];
  today: string;
  /** Called when the date chip over a chosen day is pressed. */
  onOpenDay: (day: string) => void;
};

/**
 * The year as a garden: one cell per day, a hand-drawn plant where something was written
 * and a dot where nothing was or the day has not come yet. Tapping a cell names its day in
 * a chip; tapping the chip opens the day. Drawn as one picture so a whole year stays light.
 */
export function YearGarden({ days, today, onOpenDay }: Props) {
  const t = useTheme();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const field = useRef<ComponentRef<typeof View>>(null);

  const cell = width > 0 ? width / GARDEN_COLUMNS : 0;
  const rows = Math.ceil(days.length / GARDEN_COLUMNS);
  const height = cell * rows;
  const scale = (cell / FIELD) * OVERGROW;
  const inset = (cell - FIELD * scale) / 2;
  const written = days.filter((d) => d.written).length;
  const chosen = picked !== null ? days[picked] : undefined;

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {cell > 0 ? (
        <Pressable
          ref={field}
          accessibilityLabel={`the year as a garden, ${written} days written`}
          accessibilityHint="tap a day to name it"
          // The touch is placed against the garden's own corner: a press can land on the
          // picture inside, whose own coordinates are not the garden's.
          onPress={(e) => {
            const { pageX, pageY } = e.nativeEvent;
            field.current?.measureInWindow((x, y) =>
              setPicked(cellAt(pageX - x, pageY - y, cell, GARDEN_COLUMNS, days.length)),
            );
          }}
          style={{ width, height }}
        >
          <Svg width={width} height={height} pointerEvents="none">
            {days.map((d, i) => {
              const x = (i % GARDEN_COLUMNS) * cell;
              const y = Math.floor(i / GARDEN_COLUMNS) * cell;
              if (d.written) {
                return (
                  <G key={d.day} transform={`translate(${x + inset} ${y + inset}) scale(${scale})`}>
                    <Path
                      d={PLANTS[plantFor(d.day, PLANTS.length)]}
                      stroke={t.color.ink}
                      strokeWidth={1.5}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </G>
                );
              }
              // Dots sit a touch off the grid, as if placed by hand.
              const n = daySeed(d.day);
              const dx = ((n % 5) - 2) * 0.5;
              const dy = (((n >> 3) % 5) - 2) * 0.5;
              return (
                <Circle
                  key={d.day}
                  cx={x + cell / 2 + dx}
                  cy={y + cell / 2 + dy}
                  r={DOT_R}
                  fill={d.future ? t.color.inkFaint : t.color.ink}
                />
              );
            })}
            {days.map((d, i) =>
              d.day === today ? (
                <Path
                  key="today"
                  d={`M${(i % GARDEN_COLUMNS) * cell + cell * 0.2} ${
                    Math.floor(i / GARDEN_COLUMNS) * cell + cell - 0.5
                  }h${cell * 0.6}`}
                  stroke={t.color.ink}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                />
              ) : null,
            )}
          </Svg>
        </Pressable>
      ) : null}

      {chosen && picked !== null ? (
        <DayChip
          label={chosen.day === today ? 'today' : fmtLongDate(chosen.day)}
          note={chosen.future ? 'not yet' : chosen.written ? 'written' : 'nothing written'}
          // Above the cell, or below it on the top rows; kept inside the garden's width.
          x={(picked % GARDEN_COLUMNS) * cell + cell / 2}
          y={Math.floor(picked / GARDEN_COLUMNS) * cell}
          below={Math.floor(picked / GARDEN_COLUMNS) < 2}
          cell={cell}
          width={width}
          onPress={chosen.future ? undefined : () => onOpenDay(chosen.day)}
        />
      ) : null}
    </View>
  );
}

type ChipProps = {
  label: string;
  note: string;
  x: number;
  y: number;
  below: boolean;
  cell: number;
  width: number;
  onPress?: () => void;
};

/** The solid ink chip that names a chosen day. Pressing it opens the day. */
function DayChip({ label, note, x, y, below, cell, width, onPress }: ChipProps) {
  const t = useTheme();
  const [w, setW] = useState(0);
  const left = Math.max(0, Math.min(x - w / 2, width - w));
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`${label}, ${note}`}
      accessibilityHint={onPress ? 'opens the day' : undefined}
      disabled={!onPress}
      onPress={onPress}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={({ pressed }) => [
        styles.chip,
        {
          left,
          top: below ? y + cell + t.space.xs : y - t.size.chipSm - t.space.xs,
          height: t.size.chipSm,
          paddingHorizontal: t.space.sm + t.space.xs,
          borderRadius: t.radius.sm,
          backgroundColor: t.color.accent,
          // Measured before it is shown, so it never jumps into place.
          opacity: w === 0 ? 0 : pressed ? 0.8 : 1,
        },
      ]}
    >
      <Text variant="link" style={{ color: t.color.accentInk }} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { position: 'absolute', justifyContent: 'center' },
});
