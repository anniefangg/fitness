import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';

import { isDemo } from '@/features/food/demo/isDemo';
import { supabase } from '@/lib/supabase';

import { useGarden } from './garden';

type SessionState = {
  session: Session | null;
  ready: boolean;
  init: () => () => void;
};

/** Demo mode: a signed-in shape with no token behind it. Cast once, here. */
const DEMO_SESSION = {
  access_token: 'demo',
  refresh_token: 'demo',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: {
    id: 'demo-user',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'demo@example.com',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-01-01T00:00:00.000Z',
  },
} as unknown as Session;

export const useSession = create<SessionState>((set) => ({
  session: null,
  ready: false,
  init: () => {
    if (isDemo) {
      set({ session: DEMO_SESSION, ready: true });
      return () => undefined;
    }
    supabase.auth.getSession().then(({ data }) => set({ session: data.session, ready: true }));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // Never let one account's garden linger in memory after sign-out.
      if (!session) useGarden.getState().reset();
      set({ session, ready: true });
    });
    return () => data.subscription.unsubscribe();
  },
}));
