import * as Linking from 'expo-linking';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { supabase } from '@/lib/supabase';
import { useSession } from '@/stores/session';
import { ThemeProvider, useAppFonts, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

/** Finish a magic-link sign-in when the app opens from the email link. */
function useMagicLink() {
  const url = Linking.useURL();
  useEffect(() => {
    if (!url) return;
    const code = Linking.parse(url).queryParams?.code;
    if (typeof code === 'string') supabase.auth.exchangeCodeForSession(code);
  }, [url]);
}

function Navigator() {
  const t = useTheme();
  const signedIn = useSession((s) => s.session !== null);
  return (
    <>
      <StatusBar style={t.scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.color.paper } }}
      >
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const fontsLoaded = useAppFonts();
  const ready = useSession((s) => s.ready);
  const init = useSession((s) => s.init);

  useEffect(init, [init]);
  useMagicLink();

  useEffect(() => {
    if (fontsLoaded && ready) SplashScreen.hideAsync();
  }, [fontsLoaded, ready]);

  if (!fontsLoaded || !ready) return null;

  return (
    <ThemeProvider>
      <Navigator />
    </ThemeProvider>
  );
}
