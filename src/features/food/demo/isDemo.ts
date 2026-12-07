/**
 * Demo mode: the app runs on seeded in-memory data with no Supabase.
 * Start it with `EXPO_PUBLIC_DEMO=1 npx expo start --web` (see .env.demo).
 */
export const isDemo = process.env.EXPO_PUBLIC_DEMO === '1';
