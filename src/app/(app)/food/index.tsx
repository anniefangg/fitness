import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LinkLabel, Text } from '@/components';
import { EmptyDay } from '@/features/food/components/EmptyDay';
import { LOG_BUTTON_HEIGHT, LogButton } from '@/features/food/components/LogButton';
import { MacroRow } from '@/features/food/components/MacroRow';
import { formatKcal, MealCard } from '@/features/food/components/MealCard';
import { TodayHeader } from '@/features/food/components/TodayHeader';
import { localDayOf } from '@/features/food/domain/day';
import { daySummary, mealTitle } from '@/features/food/domain/summary';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

/** The device zone, read once. Not a Date, so a module constant is fine under React Compiler. */
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

const longDate = (day: string) =>
  new Date(`${day}T12:00:00`)
    .toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    .toLowerCase();

export default function FoodToday() {
  const t = useTheme();
  const today = useToday();
  const { meals, goals, loaded, error, load } = useFood();

  useEffect(() => {
    if (!loaded) load().catch(() => {});
  }, [loaded, load]);

  const summary = useMemo(() => daySummary(meals, today, TZ), [meals, today]);
  const todaysMeals = useMemo(
    () =>
      meals
        .filter((m) => m.status === 'confirmed' && localDayOf(m.eaten_at, TZ) === today)
        .sort((a, b) => a.eaten_at.localeCompare(b.eaten_at)),
    [meals, today],
  );
  const drafts = useMemo(() => meals.filter((m) => m.status === 'draft'), [meals]);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      <ScrollView
        contentContainerStyle={{
          padding: t.space.lg,
          gap: t.space.xl,
          paddingBottom: LOG_BUTTON_HEIGHT + t.space.lg * 3,
        }}
      >
        <TodayHeader
          eyebrow={longDate(today)}
          title="today"
          onLongPressTitle={() => router.push('/food/debug')}
          links={[
            { label: 'week', onPress: () => router.push('/food/week') },
            { label: 'goals', onPress: () => router.push('/food/goals') },
          ]}
        />

        <View style={{ gap: t.space.lg }}>
          <View style={{ gap: t.space.xs }}>
            <Text
              variant="figure"
              accessibilityLabel={`${formatKcal(summary.kcal)} of ${formatKcal(goals.kcal)} kcal`}
            >
              {formatKcal(summary.kcal)}
            </Text>
            <Text variant="caption" tone="soft">
              of {formatKcal(goals.kcal)} kcal
            </Text>
          </View>
          <MacroRow eaten={summary} target={goals} />
        </View>

        {!loaded && !error ? <ActivityIndicator color={t.color.inkSoft} /> : null}
        {error ? (
          <Text variant="note" tone="soft">
            {error}
          </Text>
        ) : null}

        {loaded && todaysMeals.length === 0 ? (
          <EmptyDay />
        ) : (
          <View style={{ gap: t.space.lg }}>
            {todaysMeals.map((meal) => (
              <MealCard
                key={meal.id}
                meal={meal}
                tz={TZ}
                onPress={() => router.push(`/food/meal/${meal.id}`)}
              />
            ))}
          </View>
        )}

        {drafts.length > 0 ? (
          <View
            style={{
              gap: t.space.sm,
              borderTopWidth: StyleSheet.hairlineWidth,
              borderTopColor: t.color.line,
              paddingTop: t.space.md,
            }}
          >
            <Text variant="label" tone="faint" style={{ textTransform: 'lowercase' }}>
              unfinished
            </Text>
            {drafts.map((d) => (
              <View
                key={d.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <Text variant="note" tone="soft" numberOfLines={1} style={{ flex: 1 }}>
                  {mealTitle(d)}
                </Text>
                <LinkLabel
                  label="finish"
                  tone="ink"
                  onPress={() => router.push(`/food/log/${d.id}`)}
                />
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>
      <LogButton />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
