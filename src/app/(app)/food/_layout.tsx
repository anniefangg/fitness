import { Stack } from 'expo-router';

import { useTheme } from '@/theme';

/** Food log pages. Logging flows (log, text, scan, relog, meal) are built by their own agents. */
export default function FoodLayout() {
  const t = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.color.paper } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="week" />
      <Stack.Screen name="goals" />
      <Stack.Screen name="debug" />
      <Stack.Screen name="log/index" />
      <Stack.Screen name="log/[mealId]" />
      <Stack.Screen name="text" />
      <Stack.Screen name="scan" />
      <Stack.Screen name="relog" />
      <Stack.Screen name="meal/[id]" />
    </Stack>
  );
}
