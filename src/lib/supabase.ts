import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { isDemo } from '@/features/food/demo/isDemo';

import type { Database } from './database.types';
import { largeSecureStore } from './secureStorage';

// Demo mode needs no backend; a placeholder client keeps the module shape without a network.
const url = process.env.EXPO_PUBLIC_SUPABASE_URL || (isDemo ? 'https://demo.invalid' : undefined);
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || (isDemo ? 'demo' : undefined);

if (!url || !anonKey) {
  throw new Error(
    'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env.local.',
  );
}

export const supabase = createClient<Database>(url, anonKey, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : largeSecureStore,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'pkce',
  },
});

// Only refresh tokens while the app is in the foreground.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
