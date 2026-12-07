import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Breathing, Button, EntryBar, LinkLabel, Rule, Text } from '@/components';
import { EntryPage } from '@/features/food/components/entry/EntryPage';
import { FavouriteRow } from '@/features/food/components/entry/FavouriteRow';
import { RecentMealRow } from '@/features/food/components/entry/RecentMealRow';
import { UndoLine, useUndoLog } from '@/features/food/components/entry/UndoLine';
import {
  deviceTimeZone,
  formatDayLabel,
  guessMealType,
  localDayOf,
} from '@/features/food/domain/day';
import { draftFromRow, newLocalId } from '@/features/food/domain/nutrition';
import { mealKcal, mealTitle, mealTitleShort } from '@/features/food/domain/summary';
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

/**
 * Log something you've had before: a favourite or a meal from the last fortnight.
 * One tap logs it; "logged · undo" sits in the bar by the thumb until "done" or undo,
 * and the page stays so another can be added.
 */
export default function Relog() {
  const t = useTheme();
  const today = useToday();
  const { meals, saved, loaded, load, relog, removeFavourite } = useFood();
  const undoLog = useUndoLog();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // What this visit logged and didn't take back; the bar says "done" only while it holds something.
  const [loggedIds, setLoggedIds] = useState<string[]>([]);
  const loggedAny = loggedIds.length > 0;

  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

  const recent = useMemo(() => recentMeals(meals, today), [meals, today]);
  // The thumb column is reserved per list: when any recent has a photo, both lists keep
  // the slot so the kcal column is one vertical page-wide; when none does, neither.
  const hasPhotos = recent.some((m) => m.photo_paths.length > 0);

  const logAgain = async (sourceId: string, name: string, items: DraftItem[]) => {
    if (busyId) return;
    setBusyId(sourceId);
    setError(null);
    try {
      const mealId = await relog(items, guessMealType(new Date().toISOString(), TZ));
      done();
      setLoggedIds((ids) => [...ids, mealId]);
      undoLog.show({ mealId, name });
    } catch {
      setError('that didn’t save. nothing was logged, so try once more.');
    } finally {
      setBusyId(null);
    }
  };

  /** Undo forgets the meal it took back, so the "done" pill gives way to "cancel" again. */
  const undo = async () => {
    const id = undoLog.logged?.mealId;
    const went = await undoLog.undo();
    if (went && id) setLoggedIds((ids) => ids.filter((x) => x !== id));
  };

  const remove = async (savedId: string) => {
    setError(null);
    try {
      await removeFavourite(savedId);
    } catch {
      setError('couldn’t remove that just now. it’s still in your favourites.');
    }
  };

  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/food');
  };

  const busy = busyId !== null;

  return (
    <EntryPage
      scroll
      title="log it again"
      bar={
        <EntryBar
          line={
            <UndoLine
              logged={undoLog.logged}
              undoing={undoLog.undoing}
              error={undoLog.error}
              onUndo={() => void undo()}
            />
          }
          links={
            loggedAny ? undefined : (
              <LinkLabel
                label="cancel"
                onPress={leave}
                disabled={busy}
                style={busy ? styles.off : undefined}
              />
            )
          }
          primary={
            loggedAny ? (
              <Button size="pill" label="done" onPress={leave} disabled={busy} />
            ) : undefined
          }
        />
      }
    >
      <View style={{ gap: t.space.sm }}>
        <View style={[styles.sectionRow, { gap: t.space.sm }]}>
          <Text variant="label" tone="soft">
            favourites
          </Text>
          {/* The unit sits over the kcal column, not over the thumb slot when one is reserved. */}
          <Text
            variant="caption"
            tone="soft"
            style={[
              styles.kcalCaption,
              { width: t.size.kcalColumn + (hasPhotos ? t.size.thumb + t.space.md : 0) },
            ]}
          >
            kcal
          </Text>
        </View>
        {saved.length === 0 ? (
          <Text variant="note" tone="soft">
            nothing saved yet. any meal can be kept as a favourite from its page.
          </Text>
        ) : (
          <View>
            {saved.map((s, idx) => (
              <View key={s.id}>
                {idx > 0 ? <Rule /> : null}
                <FavouriteRow
                  name={s.name}
                  kcal={s.items.reduce((sum, i) => sum + i.kcal, 0)}
                  thumb={hasPhotos ? null : 'none'}
                  busy={busyId === s.id}
                  disabled={busy && busyId !== s.id}
                  onPress={() =>
                    logAgain(
                      s.id,
                      s.name,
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
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={{ gap: t.space.sm }}>
        <Text variant="label" tone="soft">
          recent
        </Text>
        {!loaded ? (
          <LoadingRows />
        ) : recent.length === 0 ? (
          <Text variant="note" tone="soft">
            the first meal you log will show up here.
          </Text>
        ) : null}
        <View>
          {recent.map((m, i) => (
            <View key={m.id}>
              {i > 0 ? <Rule /> : null}
              <RecentMealRow
                title={mealTitleShort(m)}
                dayLabel={formatDayLabel(localDayOf(m.eaten_at, TZ), today)}
                kcal={mealKcal(m)}
                thumb={hasPhotos ? (m.photo_paths[0] ?? null) : 'none'}
                busy={busyId === m.id}
                disabled={busy && busyId !== m.id}
                onPress={() =>
                  logAgain(
                    m.id,
                    mealTitleShort(m),
                    m.items.map((row) => ({ ...draftFromRow(row), local_id: newLocalId() })),
                  )
                }
              />
            </View>
          ))}
        </View>
      </View>

      {error ? (
        <Text variant="note" tone="soft">
          {error}
        </Text>
      ) : null}
    </EntryPage>
  );
}

/** Two faint diary lines breathing while the journal is fetched, in the row's own geometry. */
function LoadingRows() {
  const t = useTheme();
  const block = (w: number | `${number}%`) => ({
    width: w,
    height: t.space.md,
    borderRadius: t.radius.sm,
    backgroundColor: t.color.paperSunken,
  });
  return (
    <Breathing>
      <View accessibilityLabel="fetching recent meals" style={{ gap: t.space.lg }}>
        {[0, 1].map((i) => (
          <View key={i} style={[styles.loadingRow, { gap: t.space.md }]}>
            <View style={styles.fill}>
              <View style={block(i === 0 ? '70%' : '55%')} />
            </View>
            <View style={block(t.space.xl)} />
          </View>
        ))}
      </View>
    </Breathing>
  );
}

const styles = StyleSheet.create({
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  kcalCaption: { textAlign: 'right' },
  loadingRow: { flexDirection: 'row', alignItems: 'center' },
  fill: { flex: 1 },
  off: { opacity: 0.4 },
});
