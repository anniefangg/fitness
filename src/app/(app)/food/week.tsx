import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { LinkLabel, Screen, Text } from '@/components';
import { formatKcal } from '@/features/food/components/MealCard';
import { MacroSplit, WeekChart } from '@/features/food/components/WeekChart';
import { formatDayLabel } from '@/features/food/domain/day';
import { weekSummary } from '@/features/food/domain/summary';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

export default function FoodWeek() {
  const t = useTheme();
  const today = useToday();
  const { meals, goals, loaded, load } = useFood();

  useEffect(() => {
    if (!loaded) load().catch(() => {});
  }, [loaded, load]);

  const week = useMemo(() => weekSummary(meals, today, TZ), [meals, today]);

  return (
    <Screen scroll>
      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}
      >
        <View style={{ gap: t.space.xs }}>
          <Text variant="label" tone="soft" style={{ textTransform: 'lowercase' }}>
            seven days
          </Text>
          <Text variant="display">this week</Text>
        </View>
        <LinkLabel label="today" onPress={() => router.back()} />
      </View>

      {!loaded ? <ActivityIndicator color={t.color.inkSoft} /> : null}

      <View style={{ gap: t.space.xs }}>
        <Text variant="figure">{week.loggedDays > 0 ? formatKcal(week.average.kcal) : '–'}</Text>
        <Text variant="caption" tone="soft">
          average a day · {week.loggedDays} of 7 days logged
        </Text>
      </View>

      <WeekChart days={week.days} target={goals.kcal} />

      <MacroSplit split={week.split} />

      <View style={{ gap: t.space.sm, paddingTop: t.space.md }}>
        {week.days.map((d) => (
          <View
            key={d.day}
            style={{ flexDirection: 'row', justifyContent: 'space-between', minHeight: 24 }}
          >
            <Text variant="mono" tone="faint">
              {formatDayLabel(d.day, today)}
            </Text>
            <Text variant="mono" tone={d.meal_count > 0 ? 'soft' : 'faint'}>
              {d.meal_count > 0 ? formatKcal(d.kcal) : '·'}
            </Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
