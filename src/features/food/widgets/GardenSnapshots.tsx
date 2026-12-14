import { useEffect, useMemo, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { GardenPicture } from '@/features/food/components/GardenPicture';
import { PLANTS } from '@/features/food/components/gardenPlants';
import { addDays, deviceTimeZone } from '@/features/food/domain/day';
import {
  plantFor,
  recentDays,
  writtenLabel,
  yearGarden,
  yearOf,
} from '@/features/food/domain/garden';
import { LOAD_DAYS, useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

import { syncWidgets } from './sync';

const TZ = deviceTimeZone();

/** The pictures' shapes: columns and cell size for each widget's proportions. */
const WIDE = { columns: 31, cell: 20 };
const TALL = { columns: 20, cell: 20 };
const RECENT = { columns: 14, cell: 20, days: 70 };
const PLANT = 96;
/** Pictures are saved at this many pixels per point so they stay sharp on the home screen. */
const DENSITY = 3;
/** Wait for the last change to settle before drawing: confirming a meal changes the list twice. */
const SETTLE_MS = 600;

const snapshot = (svg: Svg | null, width: number, height: number): Promise<string | null> =>
  new Promise((resolve) => {
    if (!svg) return resolve(null);
    try {
      svg.toDataURL((base64) => resolve(base64 || null), {
        width: width * DENSITY,
        height: height * DENSITY,
      });
    } catch {
      resolve(null);
    }
  });

/**
 * Draws the garden off screen and hands the pictures to the widgets whenever the garden
 * changes. Renders nothing visible, and nothing at all off iOS. Mounted once by the food
 * layout.
 */
export function GardenSnapshots() {
  if (Platform.OS !== 'ios') return null;
  return <Snapshots />;
}

function Snapshots() {
  const t = useTheme();
  const today = useToday();
  const year = yearOf(today);
  const { meals, writtenDays, loaded, loadWrittenDays } = useFood();
  const wide = useRef<Svg>(null);
  const tall = useRef<Svg>(null);
  const recent = useRef<Svg>(null);
  const plant = useRef<Svg>(null);

  useEffect(() => {
    loadWrittenDays(`${year}-01-01`, today).catch(() => {});
  }, [year, today, loadWrittenDays]);

  const days = useMemo(
    () => yearGarden(year, today, writtenDays, meals, TZ, addDays(today, -(LOAD_DAYS - 1))),
    [year, today, writtenDays, meals],
  );
  const lately = useMemo(() => recentDays(days, today, RECENT.days), [days, today]);
  const written = days.filter((d) => d.written).length;
  const todayWritten = days.some((d) => d.day === today && d.written);
  const rows = (n: number, columns: number) => Math.ceil(n / columns);

  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(async () => {
      const [w, tl, r, p] = await Promise.all([
        snapshot(
          wide.current,
          WIDE.columns * WIDE.cell,
          rows(days.length, WIDE.columns) * WIDE.cell,
        ),
        snapshot(
          tall.current,
          TALL.columns * TALL.cell,
          rows(days.length, TALL.columns) * TALL.cell,
        ),
        snapshot(
          recent.current,
          RECENT.columns * RECENT.cell,
          rows(lately.length, RECENT.columns) * RECENT.cell,
        ),
        todayWritten ? snapshot(plant.current, PLANT, PLANT) : Promise.resolve(null),
      ]);
      if (!w || !tl || !r) return;
      await syncWidgets(
        { wide: w, tall: tl, recent: r, plant: p },
        { today, year: String(year), written: writtenLabel(written) },
      );
    }, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [loaded, days, lately, written, todayWritten, today, year]);

  // One ink for everything: the widgets tint the picture themselves, by its shape alone.
  const ink = t.color.ink;
  return (
    <View pointerEvents="none" accessibilityElementsHidden style={styles.offscreen}>
      <GardenPicture
        ref={wide}
        days={days}
        columns={WIDE.columns}
        cell={WIDE.cell}
        ink={ink}
        faint={ink}
      />
      <GardenPicture
        ref={tall}
        days={days}
        columns={TALL.columns}
        cell={TALL.cell}
        ink={ink}
        faint={ink}
      />
      <GardenPicture
        ref={recent}
        days={lately}
        columns={RECENT.columns}
        cell={RECENT.cell}
        ink={ink}
        faint={ink}
      />
      <Svg ref={plant} width={PLANT} height={PLANT} viewBox="0 0 24 24">
        <Path
          d={PLANTS[plantFor(today, PLANTS.length)]}
          stroke={ink}
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  // Laid out so it can be drawn, but far outside the screen.
  offscreen: { position: 'absolute', left: -10000, top: 0 },
});
