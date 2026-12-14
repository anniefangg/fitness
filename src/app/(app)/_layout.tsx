import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components';
import { GardenSnapshots } from '@/features/food/widgets/GardenSnapshots';
import { useTheme } from '@/theme';

/**
 * The journal has three pages side by side: the goals (a garden of plants, one per goal),
 * the food log (today first), and the garden (the food journal's year, a plant per day).
 *
 * `dump` and `goal/[id]` belong to the goals but are not tabs. They are declared here
 * as *visible* tab routes with their bar item hidden (not `href: null`): in this router a
 * focused `href: null` route is redirected straight back to the first tab, which would
 * close the brain-dump the moment it opened. The custom TabBar reads the two style flags.
 *
 * The food section hides the bar itself on its flow routes: food/_layout sets the `food`
 * tab's `tabBarStyle` from the focused segment (see FOOD_TAB_BAR_ROUTES there).
 */
const noItem = { tabBarItemStyle: { display: 'none' as const } };
const fullPage = { ...noItem, tabBarStyle: { display: 'none' as const } };

export default function AppLayout() {
  const t = useTheme();
  return (
    <>
      <Tabs
        backBehavior="history"
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: t.color.paper },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'goals' }} />
        <Tabs.Screen name="food" options={{ title: 'food' }} />
        <Tabs.Screen name="days" options={{ title: 'garden' }} />
        <Tabs.Screen name="dump" options={fullPage} />
        <Tabs.Screen name="goal/[id]" options={fullPage} />
      </Tabs>
      {/* Keeps the home and lock screen widgets' garden up to date. Draws nothing here. */}
      <GardenSnapshots />
    </>
  );
}
