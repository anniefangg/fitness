import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Breathing, LinkLabel, LinkRow, Text } from '@/components';
import { Dock, DOCK_HEIGHT } from '@/features/food/components/LogButton';
import { goDay, goDays, goToday } from '@/features/food/components/nav';
import { TodayHeader } from '@/features/food/components/TodayHeader';
import { MacroSplit, WeekChart } from '@/features/food/components/WeekChart';
import { deviceTimeZone } from '@/features/food/domain/day';
import { weekSummary } from '@/features/food/domain/summary';
import { fmtCount, fmtKcal, fmtSpan } from '@/features/food/format';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

const TZ = deviceTimeZone();

/**
 * The week: a figure, seven strokes and the macro split. The chart is the navigation
 * (each column and day letter opens that day, with the day's kcal under its letter), so
 * there is no list of days beneath it. The chart block sits at the foot of the page,
 * above the dock, so the letters land where the thumb is; on a short screen it keeps
 * its gap from the headline and the page scrolls.
 */
export default function FoodWeek() {
  const t = useTheme();
  const today = useToday();
  const { meals, goals, loaded, error, load } = useFood();
  const [viewportH, setViewportH] = useState(0);
  const [contentH, setContentH] = useState(0);
  const [headerH, setHeaderH] = useState(0);
  const [dockH, setDockH] = useState<number>(DOCK_HEIGHT);
  const [chartNeedH, setChartNeedH] = useState(0);

  useEffect(() => {
    if (!loaded) load().catch(() => {});
  }, [loaded, load]);

  const week = useMemo(() => weekSummary(meals, today, TZ), [meals, today]);
  const first = week.days[0]?.day ?? today;
  const last = week.days[week.days.length - 1]?.day ?? today;

  const openDay = (day: string) => {
    if (day === today) goToday();
    else goDay(day);
  };

  const pad = t.space.lg;
  // The room under the headline: the viewport less the page's top padding, the headline
  // block, the gap beneath it and the dock's reservation. The chart block fills it from
  // the bottom; when there is less room than the chart needs, it simply takes its own height.
  const available =
    viewportH > 0 && headerH > 0 ? viewportH - pad - headerH - pad - (dockH + pad) : 0;
  // The gap above the strokes is a measure, not a remainder: at most two xxl of air.
  const anchored = chartNeedH > 0 ? Math.min(available, chartNeedH + t.space.xxl * 2) : 0;
  const overflows = viewportH > 0 && contentH > viewportH + 1;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      <ScrollView
        onLayout={(e) => setViewportH(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, h) => setContentH(h)}
        contentContainerStyle={{
          padding: pad,
          gap: pad,
          paddingBottom: dockH + pad,
        }}
      >
        <View onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)} style={{ gap: pad }}>
          <TodayHeader eyebrow={fmtSpan(first, last)} title="this week" />

          <Breathing active={!loaded}>
            <View style={{ gap: t.space.xs }}>
              <Text variant="figure">{week.loggedDays > 0 ? fmtKcal(week.average.kcal) : '–'}</Text>
              <Text variant="caption" tone="soft">
                {week.loggedDays > 0
                  ? `a day, on average · ${fmtCount(week.loggedDays, 'day')} written`
                  : error
                    ? 'the week couldn’t be read'
                    : 'nothing written this week yet'}
              </Text>
            </View>
          </Breathing>

          {error ? (
            <Text variant="note" tone="soft">
              {error}
            </Text>
          ) : null}
        </View>

        <View style={[styles.chartBlock, { minHeight: Math.max(0, anchored) }]}>
          <View style={{ gap: pad }} onLayout={(e) => setChartNeedH(e.nativeEvent.layout.height)}>
            <WeekChart days={week.days} target={goals.kcal} today={today} onPressDay={openDay} />
            <MacroSplit split={week.split} />
          </View>
        </View>
      </ScrollView>

      <Dock
        edge={overflows}
        onHeight={setDockH}
        links={
          <LinkRow>
            <LinkLabel label="today" onPress={goToday} />
            <LinkLabel label="days" onPress={goDays} />
            <LinkLabel label="targets" onPress={() => router.push('/food/goals')} />
          </LinkRow>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  chartBlock: { justifyContent: 'flex-end' },
});
