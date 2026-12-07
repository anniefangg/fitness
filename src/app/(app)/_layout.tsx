import { Stack } from 'expo-router';

import { useTheme } from '@/theme';

export default function AppLayout() {
  const t = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.color.paper } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="dump" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
