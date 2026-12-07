import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Breathing, LinkLabel, LinkRow, Rule, Text } from '@/components';
import { deviceTimeZone, formatTime } from '@/features/food/domain/day';
import { daySummary, mealDay } from '@/features/food/domain/summary';
import type { Meal } from '@/features/food/domain/types';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

import { fmtKcal, fmtLongDate } from '../format';
import { EmptyDay } from './EmptyDay';
import { Dock, DOCK_HEIGHT, LogButton } from './LogButton';
import { MacroRow } from './MacroRow';
import { MealCard, Thumb } from './MealCard';
import { TodayHeader } from './TodayHeader';

/** The device zone, read once outside render. */
const TZ = deviceTimeZone();

/** How long "let it go" stays armed before it relaxes. */
const ARM_MS = 4000;

type Props = {
  /** YYYY-MM-DD, the page's day. */
  day: string;
  today: string;
};

const goToday = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/food');
};

/**
 * One day of the journal. Today carries the log pill and any still-open drafts; a past
 * day is the same page titled by its full date, with "today · week" in the dock.
 */
export function DayPage({ day, today }: Props) {
  const t = useTheme();
  const isToday = day === today;
  const { meals, goals, loaded, error, load } = useFood();

  useEffect(() => {
    if (!loaded) load().catch(() => {});
  }, [loaded, load]);

  const summary = useMemo(() => daySummary(meals, day, TZ), [meals, day]);
  const daysMeals = useMemo(
    () =>
      meals
        .filter((m) => m.status === 'confirmed' && mealDay(m, TZ) === day)
        .sort((a, b) => a.eaten_at.localeCompare(b.eaten_at)),
    [meals, day],
  );
  const drafts = useMemo(
    () => (isToday ? meals.filter((m) => m.status === 'draft') : []),
    [meals, isToday],
  );
  /** The thumb slot is reserved per list: only when some meal on this day has a photo. */
  const hasPhotos = daysMeals.some((m) => m.photo_paths.length > 0);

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
        {isToday ? (
          <TodayHeader
            eyebrow={fmtLongDate(day)}
            title="today"
            onLongPressTitle={() => router.push('/food/debug')}
          />
        ) : (
          <TodayHeader title={fmtLongDate(day)} />
        )}

        <View style={{ gap: t.space.lg }}>
          <View style={{ gap: t.space.xs }}>
            <Text
              variant="figure"
              accessibilityLabel={`${fmtKcal(summary.kcal)} of ${fmtKcal(goals.kcal)} kcal`}
            >
              {fmtKcal(summary.kcal)}
            </Text>
            <Text variant="caption" tone="soft">
              of {fmtKcal(goals.kcal)} kcal
            </Text>
          </View>
          <MacroRow eaten={summary} target={goals} />
        </View>

        {error ? (
          <Text variant="note" tone="soft">
            {error}
          </Text>
        ) : null}

        {!loaded && !error ? (
          <LoadingRows />
        ) : daysMeals.length === 0 ? (
          <EmptyDay text={isToday ? undefined : 'nothing written that day.'} />
        ) : (
          <View>
            {daysMeals.map((meal, i) => (
              <View key={meal.id}>
                {i > 0 ? <Rule /> : null}
                <MealCard
                  meal={meal}
                  tz={TZ}
                  hasPhotos={hasPhotos}
                  onPress={() => router.push(`/food/meal/${meal.id}`)}
                />
              </View>
            ))}
          </View>
        )}

        {drafts.length > 0 ? (
          <View style={{ gap: t.space.sm }}>
            <Rule />
            <Text variant="label" tone="soft" style={{ paddingTop: t.space.sm }}>
              still open
            </Text>
            {drafts.map((d) => (
              <DraftRow key={d.id} draft={d} />
            ))}
          </View>
        ) : null}
      </ScrollView>

      <Dock
        links={
          isToday ? (
            <LinkRow>
              <LinkLabel label="week" onPress={() => router.push('/food/week')} />
              <LinkLabel label="targets" onPress={() => router.push('/food/goals')} />
            </LinkRow>
          ) : (
            <LinkRow>
              <LinkLabel label="today" onPress={goToday} />
              <LinkLabel label="week" onPress={() => router.push('/food/week')} />
            </LinkRow>
          )
        }
        primary={isToday ? <LogButton /> : undefined}
      />
    </SafeAreaView>
  );
}

/**
 * A draft that was started and not written up: the photo if there is one, centred on a
 * one-line caption ("photo · 4:42 pm") and two quiet links beneath it. "let it go" is two
 * taps: the first arms it for four seconds, the second discards. If that fails the row
 * stays and says so.
 */
function DraftRow({ draft }: { draft: Meal }) {
  const t = useTheme();
  const discardDraft = useFood((s) => s.discardDraft);
  const [armed, setArmed] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const photo = draft.photo_paths[0];
  const kind = photo ? 'photo' : draft.source === 'barcode' ? 'barcode' : 'note';
  const when = formatTime(draft.eaten_at, TZ);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), ARM_MS);
    return () => clearTimeout(timer);
  }, [armed]);

  const letGo = () => {
    if (!armed) {
      setArmed(true);
      return;
    }
    setArmed(false);
    setNote(null);
    discardDraft(draft.id).catch(() => setNote('couldn’t let that one go just now.'));
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.md }}>
      {photo ? <Thumb path={photo} /> : null}
      <View style={{ flex: 1 }}>
        <Text variant="note" tone="soft" numberOfLines={1}>
          {kind} · {when}
        </Text>
        {note ? (
          <Text variant="note" tone="soft" numberOfLines={1}>
            {note}
          </Text>
        ) : null}
        <LinkRow>
          <LinkLabel
            label="finish"
            tone="ink"
            onPress={() => router.push(`/food/log/${draft.id}`)}
          />
          <LinkLabel label={armed ? 'tap again to let it go' : 'let it go'} onPress={letGo} />
        </LinkRow>
      </View>
    </View>
  );
}

/** Two faint diary lines breathing while the page is fetched. */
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
      <View accessibilityLabel="fetching the page" style={{ gap: t.space.lg }}>
        {[0, 1].map((i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.md }}>
            <View style={block(t.size.timeColumn - t.space.md)} />
            <View style={{ flex: 1 }}>
              <View style={block(i === 0 ? '70%' : '55%')} />
            </View>
            <View style={block(t.space.xl)} />
          </View>
        ))}
      </View>
    </Breathing>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
