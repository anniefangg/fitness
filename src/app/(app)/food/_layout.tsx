import { Stack, useNavigation, useSegments } from 'expo-router';
import { useLayoutEffect } from 'react';

import { Voice } from '@/components';
import { GardenSnapshots } from '@/features/food/widgets/GardenSnapshots';
import { useTheme } from '@/theme';

/**
 * The only food routes that keep the journal's tab bar. Every other food route (the
 * editor, describe, scan, re-log, targets) hides it and owns its own single bottom bar.
 * A new flow screen hides the bar simply by not being listed here.
 */
export const FOOD_TAB_BAR_ROUTES: ReadonlySet<string> = new Set([
  'index',
  'week',
  'days',
  'day/[day]',
]);

/** The food stack's route name from the URL segments: `['(app)', 'food', 'day', '[day]']` → `day/[day]`. */
export const foodRouteFromSegments = (segments: readonly string[]): string => {
  const at = segments.indexOf('food');
  const rest = at >= 0 ? segments.slice(at + 1) : [];
  return rest.length === 0 ? 'index' : rest.join('/');
};

const HIDDEN = { tabBarStyle: { display: 'none' as const } };
const SHOWN = { tabBarStyle: undefined };

/** Food log pages. The whole section speaks in lowercase. */
export default function FoodLayout() {
  const t = useTheme();
  const segments = useSegments();
  // The food tab's own navigation object: its options are the `food` tab's options.
  const tab = useNavigation();
  const showsBar = FOOD_TAB_BAR_ROUTES.has(foodRouteFromSegments(segments));

  useLayoutEffect(() => {
    tab.setOptions(showsBar ? SHOWN : HIDDEN);
  }, [tab, showsBar]);

  return (
    <Voice labelCase="lower">
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.color.paper } }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="week" />
        <Stack.Screen name="days" />
        <Stack.Screen name="day/[day]" />
        <Stack.Screen name="goals" />
        <Stack.Screen name="debug" />
        <Stack.Screen name="log/index" />
        <Stack.Screen name="log/[mealId]" />
        <Stack.Screen name="roll" />
        <Stack.Screen name="text" />
        <Stack.Screen name="scan" />
        <Stack.Screen name="relog" />
        <Stack.Screen name="meal/[id]" />
      </Stack>
      {/* Keeps the home and lock screen widgets' garden up to date. Draws nothing here. */}
      <GardenSnapshots />
    </Voice>
  );
}
