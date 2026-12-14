import { type ComponentRef, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import { cellAt, type YearDay } from '@/features/food/domain/garden';
import { useTheme } from '@/theme';

import { fmtLongDate } from '../format';
import { GardenPicture } from './GardenPicture';

/** Cells per row. Fifteen keeps a year to about twenty-five rows on a phone. */
export const GARDEN_COLUMNS = 15;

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
          <GardenPicture
            days={days}
            columns={GARDEN_COLUMNS}
            cell={cell}
            ink={t.color.ink}
            faint={t.color.inkFaint}
            today={today}
          />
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
