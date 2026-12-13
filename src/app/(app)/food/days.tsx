import { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Breathing, LinkLabel, LinkRow, Text } from '@/components';
import { DaysGarden } from '@/features/food/components/DaysGarden';
import { Dock, DOCK_HEIGHT } from '@/features/food/components/LogButton';
import { goDay, goToday, goWeek } from '@/features/food/components/nav';
import { TodayHeader } from '@/features/food/components/TodayHeader';
import { deviceTimeZone } from '@/features/food/domain/day';
import { daysGarden } from '@/features/food/domain/summary';
import { fmtCount, fmtSpan } from '@/features/food/format';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

const TZ = deviceTimeZone();

/**
 * The days: the last five weeks as a garden. A written day grows a small mark, an
 * unwritten one stays a dot, and every cell opens its day. No totals and no streaks.
 */
export default function FoodDays() {
  const t = useTheme();
  const today = useToday();
  const { meals, loaded, error, load } = useFood();

  useEffect(() => {
    if (!loaded) load().catch(() => {});
  }, [loaded, load]);

  const days = useMemo(() => daysGarden(meals, today, TZ), [meals, today]);
  const written = days.filter((d) => d.written).length;
  const first = days[0]?.day ?? today;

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
          <TodayHeader eyebrow={fmtSpan(first, today)} title="the days" />
          <Text variant="caption" tone="soft">
            {error
              ? 'the days couldn’t be read'
              : written > 0
                ? `${fmtCount(written, 'day')} written · tap one to open it`
                : 'nothing written yet'}
          </Text>
        </View>

        <Breathing active={!loaded}>
          <DaysGarden
            days={days}
            today={today}
            onPressDay={(day) => (day === today ? goToday() : goDay(day))}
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
