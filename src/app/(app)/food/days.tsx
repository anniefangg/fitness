import { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Breathing, LinkLabel, LinkRow, Text } from '@/components';
import { YearGarden } from '@/features/food/components/YearGarden';
import { Dock, DOCK_HEIGHT } from '@/features/food/components/LogButton';
import { goDay, goToday, goWeek } from '@/features/food/components/nav';
import { TodayHeader } from '@/features/food/components/TodayHeader';
import { addDays, deviceTimeZone } from '@/features/food/domain/day';
import { yearGarden, yearOf } from '@/features/food/domain/garden';
import { fmtCount } from '@/features/food/format';
import { LOAD_DAYS, useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

const TZ = deviceTimeZone();

/**
 * The days: this year as a garden. A written day grows a plant, an unwritten one stays a
 * dot, and so does every day still to come. Tapping a day names it; the chip opens it.
 * No totals and no streaks: the count is how many days have something written.
 */
export default function FoodDays() {
  const t = useTheme();
  const today = useToday();
  const year = yearOf(today);
  const { meals, writtenDays, loaded, error, load, loadWrittenDays } = useFood();

  useEffect(() => {
    if (!loaded) load().catch(() => {});
  }, [loaded, load]);

  useEffect(() => {
    loadWrittenDays(`${year}-01-01`, today).catch(() => {});
  }, [year, today, loadWrittenDays]);

  const days = useMemo(
    () => yearGarden(year, today, writtenDays, meals, TZ, addDays(today, -(LOAD_DAYS - 1))),
    [year, today, writtenDays, meals],
  );
  const written = days.filter((d) => d.written).length;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      <ScrollView
        contentContainerStyle={{
          padding: t.space.lg,
          gap: t.space.xl,
          paddingBottom: DOCK_HEIGHT + t.space.lg,
        }}
      >
        <View style={{ gap: t.space.md }}>
          <TodayHeader eyebrow={String(year)} title="the days" />
          <Text variant="caption" tone="soft">
            {error
              ? 'the days couldn’t be read'
              : written > 0
                ? `${fmtCount(written, 'day')} written · tap one to see it`
                : 'nothing written yet'}
          </Text>
        </View>

        <Breathing active={!loaded}>
          <YearGarden
            days={days}
            today={today}
            onOpenDay={(day) => (day === today ? goToday() : goDay(day))}
          />
        </Breathing>
      </ScrollView>

      <Dock
        links={
          <LinkRow>
            <LinkLabel label="today" onPress={goToday} />
            <LinkLabel label="week" onPress={goWeek} />
          </LinkRow>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
