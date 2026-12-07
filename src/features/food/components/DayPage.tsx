import { router } from 'expo-router';
import { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Breathing, LinkLabel, Rule, Text } from '@/components';
import { deviceTimeZone, formatDayLabel, formatTime } from '@/features/food/domain/day';
import { daySummary, mealDay } from '@/features/food/domain/summary';
import type { Meal } from '@/features/food/domain/types';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

import { fmtKcal, fmtLongDate } from '../format';
import { EmptyDay } from './EmptyDay';
import { LOG_BUTTON_HEIGHT, LOG_BUTTON_LIFT, LogButton } from './LogButton';
import { MacroRow } from './MacroRow';
import { MealCard, THUMB, Thumb, TIME_COLUMN } from './MealCard';
import { TodayHeader } from './TodayHeader';

/** The device zone, read once outside render. */
const TZ = deviceTimeZone();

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
 * day is the same page with its date as the title and a quiet "today" link back.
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

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      <ScrollView
        contentContainerStyle={{
          padding: t.space.lg,
          gap: t.space.xl,
          paddingBottom: isToday ? LOG_BUTTON_HEIGHT + LOG_BUTTON_LIFT + t.space.lg : t.space.xl,
        }}
      >
        <TodayHeader
          eyebrow={fmtLongDate(day)}
          title={isToday ? 'today' : formatDayLabel(day, today)}
          onLongPressTitle={isToday ? () => router.push('/food/debug') : undefined}
          links={
            isToday
              ? [
                  { label: 'week', onPress: () => router.push('/food/week') },
                  { label: 'goals', onPress: () => router.push('/food/goals') },
                ]
              : [{ label: 'today', onPress: goToday }]
          }
        />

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
                  onPress={() => router.push(`/food/meal/${meal.id}`)}
                />
              </View>
            ))}
          </View>
        )}

        {drafts.length > 0 ? (
          <View style={{ gap: t.space.sm }}>
            <Rule />
            <Text variant="label" tone="faint" style={{ paddingTop: t.space.sm }}>
              still open
            </Text>
            {drafts.map((d) => (
              <DraftRow key={d.id} draft={d} />
            ))}
          </View>
        ) : null}
      </ScrollView>
      {isToday ? <LogButton /> : null}
    </SafeAreaView>
  );
}

/** A draft that was started and not written up: what it is, when, and two quiet links. */
function DraftRow({ draft }: { draft: Meal }) {
  const t = useTheme();
  const discardDraft = useFood((s) => s.discardDraft);
  const photo = draft.photo_paths[0];
  const kind = photo ? 'photo' : draft.source === 'barcode' ? 'barcode' : 'note';
  const when = formatTime(draft.eaten_at, TZ);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.md, minHeight: THUMB }}>
      {photo ? <Thumb path={photo} /> : null}
      <Text variant="note" tone="soft" numberOfLines={2} style={{ flex: 1 }}>
        {kind} from {when}
      </Text>
      <View style={{ flexDirection: 'row', gap: t.space.xs }}>
        <LinkLabel label="finish" tone="ink" onPress={() => router.push(`/food/log/${draft.id}`)} />
        <LinkLabel label="let it go" onPress={() => discardDraft(draft.id).catch(() => {})} />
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
            <View style={block(TIME_COLUMN - t.space.md)} />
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
