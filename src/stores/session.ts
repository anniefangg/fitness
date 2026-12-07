import type { Session } from '@supabase/supabase-js';
import { create } from 'zustand';

import { supabase } from '@/lib/supabase';

import { useGarden } from './garden';

type SessionState = {
  session: Session | null;
  ready: boolean;
  init: () => () => void;
};

export const useSession = create<SessionState>((set) => ({
  session: null,
  ready: false,
  init: () => {
    supabase.auth.getSession().then(({ data }) => set({ session: data.session, ready: true }));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // Never let one account's garden linger in memory after sign-out.
      if (!session) useGarden.getState().reset();
      set({ session, ready: true });
    });
    return () => data.subscription.unsubscribe();
  },
}));
