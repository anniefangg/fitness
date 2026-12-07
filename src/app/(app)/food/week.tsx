import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Breathing, LinkLabel, LinkRow, Text } from '@/components';
import { Dock, DOCK_HEIGHT } from '@/features/food/components/LogButton';
import { TodayHeader } from '@/features/food/components/TodayHeader';
import { MacroSplit, WeekChart } from '@/features/food/components/WeekChart';
import { deviceTimeZone } from '@/features/food/domain/day';
import { weekSummary } from '@/features/food/domain/summary';
import { fmtCount, fmtKcal, fmtSpan } from '@/features/food/format';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

const TZ = deviceTimeZone();

const goToday = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/food');
};

/**
 * The week: a figure, seven strokes and the macro split. The chart is the navigation
 * (each column and day letter opens that day), so there is no list of days beneath it.
 */
export default function FoodWeek() {
  const t = useTheme();
  const today = useToday();
  const { meals, goals, loaded, error, load } = useFood();

  useEffect(() => {
    if (!loaded) load().catch(() => {});
  }, [loaded, load]);

  const week = useMemo(() => weekSummary(meals, today, TZ), [meals, today]);
  const first = week.days[0]?.day ?? today;
  const last = week.days[week.days.length - 1]?.day ?? today;

  const openDay = (day: string) => {
    if (day === today) goToday();
    else router.push({ pathname: '/food/day/[day]', params: { day } });
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      <ScrollView
        contentContainerStyle={{
          padding: t.space.lg,
          gap: t.space.lg,
          paddingBottom: DOCK_HEIGHT + t.space.lg,
        }}
      >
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

        <View style={{ gap: t.space.lg }}>
          <WeekChart days={week.days} target={goals.kcal} today={today} onPressDay={openDay} />
          <MacroSplit split={week.split} />
        </View>
      </ScrollView>

      <Dock
        links={
          <LinkRow>
            <LinkLabel label="today" onPress={goToday} />
            <LinkLabel label="targets" onPress={() => router.push('/food/goals')} />
          </LinkRow>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
