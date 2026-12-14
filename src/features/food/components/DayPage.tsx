import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LinkLabel, LinkRow, Rule, Text } from '@/components';
import { addDays, deviceTimeZone, formatDayLabel, formatTime } from '@/features/food/domain/day';
import {
  daySummary,
  mealDay,
  mealKcal,
  mealTitleShort,
  weekSummary,
} from '@/features/food/domain/summary';
import type { Meal } from '@/features/food/domain/types';
import { useFood } from '@/features/food/store';
import { size, useTheme } from '@/theme';

import { fmtKcal, fmtLongDate } from '../format';
import { DiaryRow } from './DiaryRow';
import { EmptyDay, LoadingRows } from './EmptyDay';
import { Dock, DOCK_HEIGHT, LogButton, LogSheet } from './LogButton';
import { MacroRow } from './MacroRow';
import { goToday, goWeek } from './nav';
import { TodayHeader } from './TodayHeader';
import { WaterRow } from './WaterRow';

/** The device zone, read once outside render. */
const TZ = deviceTimeZone();

/** Pads the 18pt caption line to a 44pt row (`size.row`) above and below. */
const CAPTION_SLOP = (size.row - 18) / 2;

type Props = {
  /** YYYY-MM-DD, the page's day. */
  day: string;
  today: string;
  /**
   * Swiping moves between days: right for the day before, left for the day after. The
   * page itself never swipes past today. Without this the page does not swipe.
   */
  onChangeDay?: (day: string) => void;
  /** The dock's "today" link, when the owner needs to do more than navigate. */
  onGoToday?: () => void;
};

/** A swipe counts once it has travelled this far, or is this quick (points per ms). */
const SWIPE_DISTANCE = 64;
const SWIPE_SPEED = 0.45;
const SLIDE_MS = 160;

/** What a still-open draft is called on the page: what was started, not what it weighs. */
const draftTitle = (d: Meal) => {
  const kind = d.photo_paths.length > 0 ? 'photo' : d.source === 'barcode' ? 'barcode' : 'note';
  return `a ${kind}, not written up yet`;
};

/** When a draft was started: the time, led by the day when it is from another day. */
const draftWhen = (d: Meal, today: string) => {
  const day = mealDay(d, TZ);
  const time = formatTime(d.eaten_at, TZ);
  return day === today ? time : `${formatDayLabel(day, today)} · ${time}`;
};

/**
 * One day of the journal. Today carries the log pill, any still-open drafts and one line
 * about the week; a past day is the same page titled by its full date, with
 * "today · week" in the dock.
 */
export function DayPage({ day, today, onChangeDay, onGoToday }: Props) {
  const t = useTheme();
  const isToday = day === today;
  const { meals, goals, water, addWater, loaded, error, load, ensureDay } = useFood();
  const { width } = useWindowDimensions();

  // A day from before the loaded window (opened from the garden, or swiped back to).
  useEffect(() => {
    if (loaded) ensureDay(day).catch(() => {});
  }, [loaded, day, ensureDay]);

  // Swiping between days. The page follows the finger, slides off, and the new day slides
  // in from the other side. Everything the gesture needs is kept in one ref so the
  // responder, made once, always sees the current day.
  const [slide] = useState(() => new Animated.Value(0));
  const swipe = useRef({ day, today, width, onChangeDay, entering: 0, reduce: false });
  useEffect(() => {
    swipe.current = { ...swipe.current, day, today, width, onChangeDay };
  }, [day, today, width, onChangeDay]);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((on) => {
        swipe.current.reduce = on;
      })
      .catch(() => {});
  }, []);
  // The new day arrives from the side the swipe was heading to.
  useEffect(() => {
    const from = swipe.current.entering;
    if (from === 0) return;
    swipe.current.entering = 0;
    slide.setValue(from * swipe.current.width * 0.35);
    Animated.timing(slide, { toValue: 0, duration: SLIDE_MS, useNativeDriver: true }).start();
  }, [day, slide]);

  // The responder reads `swipe.current` only inside touch callbacks, never while rendering.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() =>
    PanResponder.create({
      // Only a clearly sideways drag: the page still scrolls up and down as before.
      onMoveShouldSetPanResponder: (_, g) =>
        swipe.current.onChangeDay !== undefined &&
        Math.abs(g.dx) > 12 &&
        Math.abs(g.dx) > Math.abs(g.dy) * 2,
      onPanResponderMove: (_, g) => {
        const s = swipe.current;
        // Dragging towards tomorrow from today only gives a little.
        const blocked = g.dx < 0 && s.day >= s.today;
        slide.setValue(blocked ? g.dx * 0.15 : g.dx);
      },
      onPanResponderRelease: (_, g) => {
        const s = swipe.current;
        const far = Math.abs(g.dx) > SWIPE_DISTANCE || Math.abs(g.vx) > SWIPE_SPEED;
        const step = g.dx > 0 ? -1 : 1;
        const allowed = step === -1 || s.day < s.today;
        if (!far || !allowed || !s.onChangeDay) {
          Animated.spring(slide, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
          return;
        }
        const next = addDays(s.day, step);
        const go = s.onChangeDay;
        if (s.reduce) {
          slide.setValue(0);
          go(next);
          return;
        }
        s.entering = step;
        Animated.timing(slide, {
          toValue: -step * s.width,
          duration: SLIDE_MS,
          useNativeDriver: true,
        }).start(() => go(next));
      },
      onPanResponderTerminate: () => {
        Animated.spring(slide, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
      },
    }),
  );
  const [sheetOpen, setSheetOpen] = useState(false);
  // The dock's edge is drawn only while the page scrolls under it.
  const [viewportH, setViewportH] = useState(0);
  const [contentH, setContentH] = useState(0);
  const [dockH, setDockH] = useState<number>(DOCK_HEIGHT);
  const overflows = viewportH > 0 && contentH > viewportH + 1;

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
  /** Today only: the week's average, for the one line at the end of the page. */
  const week = useMemo(
    () => (isToday ? weekSummary(meals, today, TZ) : null),
    [isToday, meals, today],
  );
  /** The thumb slot is reserved per list: only when some meal or draft on this day has a photo. */
  const hasPhotos = [...daysMeals, ...drafts].some((m) => m.photo_paths.length > 0);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      <Animated.View
        style={[styles.fill, { transform: [{ translateX: slide }] }]}
        {...pan.panHandlers}
        accessibilityActions={
          onChangeDay
            ? [
                { name: 'decrement', label: 'the day before' },
                ...(isToday ? [] : [{ name: 'increment', label: 'the day after' }]),
              ]
            : undefined
        }
        onAccessibilityAction={(e) => {
          if (!onChangeDay) return;
          if (e.nativeEvent.actionName === 'decrement') onChangeDay(addDays(day, -1));
          if (e.nativeEvent.actionName === 'increment' && !isToday) onChangeDay(addDays(day, 1));
        }}
      >
        <ScrollView
          onLayout={(e) => setViewportH(e.nativeEvent.layout.height)}
          onContentSizeChange={(_, h) => setContentH(h)}
          contentContainerStyle={{
            padding: t.space.lg,
            gap: t.space.xl,
            paddingBottom: dockH + t.space.lg,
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
              {/* The caption is the door to targets: same face, no underline, a 44pt hit via hitSlop. */}
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`targets, ${fmtKcal(goals.kcal)} kcal a day`}
                accessibilityHint="opens targets"
                onPress={() => router.push('/food/goals')}
                hitSlop={{
                  top: CAPTION_SLOP,
                  bottom: CAPTION_SLOP,
                  left: t.space.md,
                  right: t.space.md,
                }}
                style={({ pressed }) => [styles.caption, { opacity: pressed ? 0.6 : 1 }]}
              >
                <Text variant="caption" tone="soft">
                  of {fmtKcal(goals.kcal)} kcal
                </Text>
              </Pressable>
            </View>
            <MacroRow eaten={summary} target={goals} />
            <WaterRow
              ml={water[day] ?? 0}
              onAdd={(delta) => {
                addWater(day, delta).catch(() => {});
              }}
            />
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
                  <DiaryRow
                    title={mealTitleShort(meal)}
                    caption={formatTime(meal.eaten_at, TZ)}
                    kcal={mealKcal(meal)}
                    thumb={hasPhotos ? (meal.photo_paths[0] ?? null) : 'none'}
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
              <View>
                {drafts.map((d, i) => (
                  <View key={d.id}>
                    {i > 0 ? <Rule /> : null}
                    {/* The same row as a meal, with no number yet; "let it go" waits in the editor's bar. */}
                    <DiaryRow
                      title={draftTitle(d)}
                      caption={draftWhen(d, today)}
                      kcal={null}
                      thumb={hasPhotos ? (d.photo_paths[0] ?? null) : 'none'}
                      accessibilityHint="opens it to finish"
                      onPress={() => router.push(`/food/log/${d.id}`)}
                    />
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {week && week.loggedDays > 0 ? <WeekLine average={week.average.kcal} /> : null}
        </ScrollView>
      </Animated.View>

      <Dock
        edge={overflows}
        onHeight={setDockH}
        links={
          isToday ? (
            // "targets" lives on the week page: three links do not fit beside the pill at 390pt.
            <LinkRow>
              <LinkLabel label="week" onPress={goWeek} />
              <LinkLabel label="other ways" onPress={() => setSheetOpen(true)} />
            </LinkRow>
          ) : (
            <LinkRow>
              <LinkLabel label="today" onPress={onGoToday ?? goToday} />
              <LinkLabel label="week" onPress={goWeek} />
            </LinkRow>
          )
        }
        primary={isToday ? <LogButton onLongPress={() => setSheetOpen(true)} /> : undefined}
      />

      {isToday ? <LogSheet open={sheetOpen} onClose={() => setSheetOpen(false)} /> : null}
    </SafeAreaView>
  );
}

/**
 * The one line Today says about the week, at the end of the flow: "this week · 1,443 a
 * day", in the link face, soft, and a door to the week page. Not drawn when nothing is
 * written this week yet.
 */
function WeekLine({ average }: { average: number }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`this week, ${fmtKcal(average)} kcal a day on average`}
      accessibilityHint="opens the week"
      onPress={goWeek}
      hitSlop={{ top: t.space.sm, bottom: t.space.sm, left: 0, right: 0 }}
      style={({ pressed }) => [
        styles.weekLine,
        { minHeight: t.size.row, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Text variant="link" tone="soft" numberOfLines={1}>
        this week
        <Text variant="link" tone="faint">
          {' · '}
        </Text>
        {fmtKcal(average)} a day
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  caption: { alignSelf: 'flex-start' },
  weekLine: { justifyContent: 'center', alignSelf: 'flex-start' },
});
