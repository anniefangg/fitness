import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '@/components';
import { useTheme } from '@/theme';

import { formatTime } from '../../domain/day';
import { type RollPhoto, traySlotX } from '../../domain/roll';

const COLUMNS = 3;
/** How long a photo takes to travel from the grid to the tray. */
export const FLIGHT_MS = 380;
const REFLOW_MS = 240;

type ViewNode = ComponentRef<typeof View>;

type Rect = { x: number; y: number; w: number; h: number };
type Flight = { id: string; uri: string; from: Rect; to: Rect };

type Props = {
  /** What the grid may show (today's photos, or all of them). */
  photos: readonly RollPhoto[];
  /** The tray, in the order chosen. A chosen photo stays here even when the grid no longer lists it. */
  chosen: readonly RollPhoto[];
  /** Label for a tray photo that is not from today ("yesterday", "fri 11 dec"); null on today. */
  dayLabel: (photo: RollPhoto) => string | null;
  onChoose: (id: string) => void;
  onPutBack: (id: string) => void;
  tz: string;
  disabled?: boolean;
};

const measure = (node: ViewNode | null): Promise<Rect | null> =>
  new Promise((resolve) => {
    if (!node) return resolve(null);
    node.measureInWindow((x, y, w, h) => resolve({ x, y, w, h }));
  });

/**
 * The camera roll picker's body: a tray of chosen photos above a grid of the day's
 * photos. Tapping a photo in the grid lifts it out and flies it up to the next slot in the
 * tray while the grid closes the gap; tapping it in the tray puts it back.
 */
export function RollPicker({ photos, chosen, dayLabel, onChoose, onPutBack, tz, disabled }: Props) {
  const t = useTheme();
  const reduceMotion = useReducedMotion();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [gridW, setGridW] = useState(0);
  const root = useRef<ViewNode>(null);
  const tray = useRef<ViewNode>(null);
  const trayScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const cells = useRef(new Map<string, ViewNode>());

  const gap = t.space.sm;
  const slotW = t.size.trayW;
  const slotH = t.size.trayH;
  const cell = gridW > 0 ? (gridW - gap * (COLUMNS - 1)) / COLUMNS : 0;
  const flying = new Set(flights.map((f) => f.id));
  const chosenIds = new Set(chosen.map((p) => p.id));
  const inTray = chosen;
  /** Day labels appear under the tray only once a photo from another day is in it. */
  const anyOtherDay = chosen.some((p) => dayLabel(p) !== null);
  const inGrid = photos.filter((p) => !chosenIds.has(p.id));

  // Keep the newest slot in view: the flight lands against the tray's right edge.
  useEffect(() => {
    if (chosen.length > 0) trayScroll.current?.scrollToEnd({ animated: !reduceMotion });
  }, [chosen.length, reduceMotion]);

  const choose = async (photo: RollPhoto, index: number) => {
    if (disabled) return;
    const [from, origin, trayRect] = await Promise.all([
      measure(cells.current.get(photo.id) ?? null),
      measure(root.current),
      measure(tray.current),
    ]);
    if (from && origin && trayRect && !reduceMotion) {
      const to: Rect = {
        x: trayRect.x - origin.x + traySlotX(index, slotW, gap, trayRect.w),
        y: trayRect.y - origin.y,
        w: slotW,
        h: slotH,
      };
      const start: Rect = { x: from.x - origin.x, y: from.y - origin.y, w: from.w, h: from.h };
      setFlights((list) => [...list, { id: photo.id, uri: photo.uri, from: start, to }]);
    }
    onChoose(photo.id);
  };

  const land = (id: string) => setFlights((list) => list.filter((f) => f.id !== id));

  return (
    <View ref={root} style={styles.fill}>
      <View style={{ gap: t.space.sm }}>
        <View
          ref={tray}
          style={{
            minHeight: slotH,
            borderRadius: t.radius.photo,
            backgroundColor: inTray.length === 0 ? t.color.paperRaised : 'transparent',
            justifyContent: 'center',
          }}
        >
          {inTray.length === 0 ? (
            <Text variant="note" tone="soft" style={{ paddingHorizontal: t.space.md }}>
              tap a photo and it moves up here.
            </Text>
          ) : (
            <ScrollView
              ref={trayScroll}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap }}
            >
              {inTray.map((p) => (
                <Animated.View key={p.id} layout={LinearTransition.duration(REFLOW_MS)}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`chosen photo from ${[
                      dayLabel(p),
                      formatTime(p.takenAt, tz),
                    ]
                      .filter(Boolean)
                      .join(', ')}`}
                    accessibilityHint="puts it back"
                    disabled={disabled}
                    onPress={() => onPutBack(p.id)}
                    // Hidden until its flight lands, so the photo is never in two places.
                    style={{ opacity: flying.has(p.id) ? 0 : 1 }}
                  >
                    <Image
                      source={{ uri: p.uri }}
                      accessibilityIgnoresInvertColors
                      style={{
                        width: slotW,
                        height: slotH,
                        borderRadius: t.radius.photo,
                        backgroundColor: t.color.paperSunken,
                      }}
                    />
                    {anyOtherDay ? (
                      <Text variant="label" tone="soft" style={{ paddingTop: t.space.xs }}>
                        {dayLabel(p) ?? 'today'}
                      </Text>
                    ) : null}
                  </Pressable>
                </Animated.View>
              ))}
            </ScrollView>
          )}
        </View>
        <Text variant="caption" tone="soft">
          {inTray.length === 0
            ? 'each photo becomes its own meal.'
            : `${inTray.length} chosen · tap one to put it back`}
        </Text>
      </View>

      <ScrollView
        style={[styles.fill, { marginTop: t.space.md }]}
        onLayout={(e) => setGridW(e.nativeEvent.layout.width)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap }}
      >
        {cell > 0
          ? inGrid.map((p, i) => (
              <Animated.View
                key={p.id}
                layout={LinearTransition.duration(REFLOW_MS)}
                entering={FadeIn.duration(REFLOW_MS)}
              >
                <Pressable
                  ref={(node) => {
                    if (node) cells.current.set(p.id, node);
                    else cells.current.delete(p.id);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`photo from ${[dayLabel(p), formatTime(p.takenAt, tz)]
                    .filter(Boolean)
                    .join(', ')}`}
                  accessibilityHint="moves it up to the chosen photos"
                  disabled={disabled}
                  onPress={() => void choose(p, chosen.length)}
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                  testID={`roll-cell-${i}`}
                >
                  <Image
                    source={{ uri: p.uri }}
                    accessibilityIgnoresInvertColors
                    style={{
                      width: cell,
                      height: cell,
                      borderRadius: t.radius.sm,
                      backgroundColor: t.color.paperSunken,
                    }}
                  />
                </Pressable>
              </Animated.View>
            ))
          : null}
      </ScrollView>

      {flights.map((f) => (
        <Flyer
          key={f.id}
          flight={f}
          fromRadius={t.radius.sm}
          toRadius={t.radius.photo}
          onLand={land}
        />
      ))}
    </View>
  );
}

type FlyerProps = {
  flight: Flight;
  fromRadius: number;
  toRadius: number;
  onLand: (id: string) => void;
};

/** One photo in the air: drawn over the page, from its grid cell to its tray slot. */
function Flyer({ flight, fromRadius, toRadius, onLand }: FlyerProps) {
  const progress = useSharedValue(0);
  const { id, from, to } = flight;

  useEffect(() => {
    progress.value = withTiming(1, { duration: FLIGHT_MS, easing: Easing.inOut(Easing.cubic) });
    const timer = setTimeout(() => onLand(id), FLIGHT_MS + 30);
    return () => clearTimeout(timer);
  }, [id, onLand, progress]);

  const style = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      left: from.x + (to.x - from.x) * p,
      top: from.y + (to.y - from.y) * p,
      width: from.w + (to.w - from.w) * p,
      height: from.h + (to.h - from.h) * p,
      borderRadius: fromRadius + (toRadius - fromRadius) * p,
      // A small lift in the middle of the trip.
      transform: [{ scale: 1 + 0.06 * Math.sin(Math.PI * p) }],
    };
  });

  return (
    <Animated.View pointerEvents="none" style={[styles.flyer, style]}>
      <Image
        source={{ uri: flight.uri }}
        accessibilityIgnoresInvertColors
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  flyer: { position: 'absolute', overflow: 'hidden' },
});
