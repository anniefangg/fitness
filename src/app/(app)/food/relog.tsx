import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';

import { Button, Screen, Text } from '@/components';
import { FavouriteRow } from '@/features/food/components/entry/FavouriteRow';
import { RecentMealRow } from '@/features/food/components/entry/RecentMealRow';
import {
  deviceTimeZone,
  formatDayLabel,
  guessMealType,
  localDayOf,
} from '@/features/food/domain/day';
import { draftFromRow, newLocalId } from '@/features/food/domain/nutrition';
import { mealKcal, mealTitle } from '@/features/food/domain/summary';
import type { DraftItem, Meal } from '@/features/food/domain/types';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

const TZ = deviceTimeZone();
const RECENT_DAYS = 14;

const dayOffset = (day: string, today: string) =>
  Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${day}T12:00:00Z`)) / 86_400_000);

/** Confirmed meals from the last 14 days, newest first, one per title. */
const recentMeals = (meals: Meal[], today: string) => {
  const seen = new Set<string>();
  return meals
    .filter((m) => m.status === 'confirmed' && m.items.length > 0)
    .filter((m) => {
      const offset = dayOffset(localDayOf(m.eaten_at, TZ), today);
      return offset >= 0 && offset < RECENT_DAYS;
    })
    .sort((a, b) => b.eaten_at.localeCompare(a.eaten_at))
    .filter((m) => {
      const title = mealTitle(m);
      if (seen.has(title)) return false;
      seen.add(title);
      return true;
    });
};

const done = () =>
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

/** Log something you've had before: a favourite or a meal from the last fortnight. */
export default function Relog() {
  const t = useTheme();
  const today = useToday();
  const { meals, saved, loaded, load, relog, removeFavourite } = useFood();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

  const recent = useMemo(() => recentMeals(meals, today), [meals, today]);

  const logAgain = async (sourceId: string, items: DraftItem[]) => {
    if (busyId) return;
    setBusyId(sourceId);
    setError(null);
    try {
      await relog(items, guessMealType(new Date().toISOString(), TZ));
      done();
      router.replace('/food');
    } catch {
      setError('that didn’t save. nothing was logged, so try once more.');
      setBusyId(null);
    }
  };

  const remove = async (savedId: string) => {
    setError(null);
    try {
      await removeFavourite(savedId);
    } catch {
      setError('couldn’t remove that just now. it’s still in your favourites.');
    }
  };

  return (
    <Screen scroll>
      <View style={{ gap: t.space.xs }}>
        <Text variant="label" tone="soft">
          food
        </Text>
        <Text variant="display">log it again</Text>
      </View>

      <View style={{ gap: t.space.sm }}>
        <Text variant="label" tone="soft">
          favourites
        </Text>
        {saved.length === 0 ? (
          <Text variant="note" tone="soft">
            nothing saved yet. any meal can be kept as a favourite from its page.
          </Text>
        ) : (
          saved.map((s) => (
            <FavouriteRow
              key={s.id}
              name={s.name}
              kcal={s.items.reduce((sum, i) => sum + i.kcal, 0)}
              onPress={() =>
                logAgain(
                  s.id,
                  s.items.map((i) => ({
                    ...i,
                    local_id: newLocalId(),
                    scale: 1,
                    ai_original: null,
                  })),
                )
              }
              onRemove={() => remove(s.id)}
            />
          ))
        )}
      </View>

      <View style={{ gap: t.space.sm }}>
        <Text variant="label" tone="soft">
          recent
        </Text>
        {loaded && recent.length === 0 ? (
          <Text variant="note" tone="soft">
            the last fortnight is still blank; the first meal you log will show up here.
          </Text>
        ) : null}
        {recent.map((m) => (
          <RecentMealRow
            key={m.id}
            title={mealTitle(m)}
            dayLabel={formatDayLabel(localDayOf(m.eaten_at, TZ), today)}
            kcal={mealKcal(m)}
            onPress={() =>
              logAgain(
                m.id,
                m.items.map((row) => ({ ...draftFromRow(row), local_id: newLocalId() })),
              )
            }
          />
        ))}
      </View>

      {error ? (
        <Text variant="note" tone="soft">
          {error}
        </Text>
      ) : null}

      <Button
        label="cancel"
        kind="quiet"
        onPress={() => router.back()}
        disabled={busyId !== null}
      />
    </Screen>
  );
}
