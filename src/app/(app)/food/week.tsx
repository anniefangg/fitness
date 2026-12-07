import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { Pressable, View } from 'react-native';

import { Breathing, Rule, Screen, Text } from '@/components';
import { TodayHeader } from '@/features/food/components/TodayHeader';
import { MacroSplit, WeekChart } from '@/features/food/components/WeekChart';
import { deviceTimeZone } from '@/features/food/domain/day';
import { weekSummary } from '@/features/food/domain/summary';
import { fmtCount, fmtKcal, fmtShortDate, fmtSpan } from '@/features/food/format';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

const TZ = deviceTimeZone();

const goToday = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/food');
};

export default function FoodWeek() {
  const t = useTheme();
  const today = useToday();
  const { meals, goals, loaded, load } = useFood();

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
    <Screen scroll>
      <TodayHeader
        eyebrow={fmtSpan(first, last)}
        title="this week"
        links={[{ label: 'today', onPress: goToday }]}
      />

      <Breathing active={!loaded}>
        <View style={{ gap: t.space.xs }}>
          <Text variant="figure">{week.loggedDays > 0 ? fmtKcal(week.average.kcal) : '–'}</Text>
          <Text variant="caption" tone="soft">
            {week.loggedDays > 0
              ? `a day, on average · ${fmtCount(week.loggedDays, 'day')} written`
              : 'nothing written this week yet'}
          </Text>
        </View>
      </Breathing>

      <View style={{ gap: t.space.lg }}>
        <WeekChart days={week.days} target={goals.kcal} today={today} onPressDay={openDay} />
        <MacroSplit split={week.split} />
      </View>

      <View>
        {week.days.map((d, i) => {
          const isToday = d.day === today;
          return (
            <View key={d.day}>
              {i > 0 ? <Rule /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${fmtShortDate(d.day)}, ${d.meal_count > 0 ? `${fmtKcal(d.kcal)} kcal` : 'nothing written'}`}
                onPress={() => openDay(d.day)}
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  minHeight: 44,
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Text variant="mono" tone={isToday ? 'ink' : 'faint'}>
                  {fmtShortDate(d.day)}
                </Text>
                <Text variant="mono" tone={isToday ? 'ink' : 'soft'}>
                  {d.meal_count > 0 ? fmtKcal(d.kcal) : ''}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
