import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components';
import { useTheme } from '@/theme';

/**
 * The journal has two pages side by side: the garden and the food log.
 *
 * `dump` and `goal/[id]` belong to the garden but are not tabs. They are declared here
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
    <Tabs
      backBehavior="history"
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: t.color.paper },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'garden' }} />
      <Tabs.Screen name="food" options={{ title: 'food' }} />
      <Tabs.Screen name="dump" options={fullPage} />
      <Tabs.Screen name="goal/[id]" options={fullPage} />
    </Tabs>
  );
}
