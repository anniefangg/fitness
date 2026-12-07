import { create } from 'zustand';

import { deriveStatus, localDay } from '@/domain';
import { stageOf, toGrowthGoal } from '@/features/garden/view';
import type { AreaRow, CheckinRow, ConfirmedItem, GoalRow, Proposal } from '@/lib/db';
import { supabase } from '@/lib/supabase';

type GardenState = {
  areas: AreaRow[];
  goals: GoalRow[];
  checkins: CheckinRow[];
  loaded: boolean;
  error: string | null;
  load: () => Promise<void>;
  reset: () => void;
  propose: (text: string) => Promise<Proposal>;
  saveDump: (rawText: string, summary: string, items: ConfirmedItem[]) => Promise<void>;
  checkIn: (goalId: string, value?: number) => Promise<void>;
  deleteCheckin: (id: string) => Promise<void>;
  updateGoal: (id: string, patch: Partial<GoalRow>) => Promise<void>;
  syncStatus: (goalId: string) => Promise<void>;
};

const fail = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

export const useGarden = create<GardenState>((set, get) => ({
  areas: [],
  goals: [],
  checkins: [],
  loaded: false,
  error: null,

  reset: () => set({ areas: [], goals: [], checkins: [], loaded: false, error: null }),

  load: async () => {
    const [areas, goals, checkins] = await Promise.all([
      supabase.from('area').select('id, key, name, sort').order('sort'),
      supabase.from('goal').select('*').order('created_at'),
      supabase.from('checkin').select('*').order('date', { ascending: false }),
    ]);
    const error = areas.error ?? goals.error ?? checkins.error;
    if (error) {
      set({ error: error.message, loaded: true });
      return;
    }
    set({
      areas: areas.data as AreaRow[],
      goals: goals.data as GoalRow[],
      checkins: checkins.data as CheckinRow[],
      loaded: true,
      error: null,
    });
  },

  propose: async (text) => {
    const { data, error } = await supabase.functions.invoke<Proposal>('brain-dump', {
      body: { text },
    });
    if (error || !data) throw new Error('The garden couldn’t read that just now. Try again?');
    return data;
  },

  saveDump: async (rawText, summary, items) => {
    const { data, error } = await supabase.rpc('save_brain_dump', {
      p_raw_text: rawText,
      p_summary: summary,
      p_items: items,
    });
    fail(error);
    set({ goals: [...get().goals, ...((data ?? []) as GoalRow[])] });
  },

  checkIn: async (goalId, value = 1) => {
    // Optimistic: the plant grows immediately, and rolls back if the save fails.
    const temp: CheckinRow = {
      id: `temp-${Date.now()}`,
      goal_id: goalId,
      date: localDay(),
      value,
      source: 'manual',
      created_at: new Date().toISOString(),
    };
    set({ checkins: [temp, ...get().checkins] });
    const { data, error } = await supabase
      .from('checkin')
      .insert({ goal_id: goalId, date: temp.date, value })
      .select()
      .single();
    if (error) {
      set({ checkins: get().checkins.filter((c) => c.id !== temp.id) });
      throw new Error(error.message);
    }
    set({ checkins: get().checkins.map((c) => (c.id === temp.id ? (data as CheckinRow) : c)) });
    await get().syncStatus(goalId);
  },

  deleteCheckin: async (id) => {
    const { error } = await supabase.from('checkin').delete().eq('id', id);
    fail(error);
    const goalId = get().checkins.find((c) => c.id === id)?.goal_id;
    set({ checkins: get().checkins.filter((c) => c.id !== id) });
    if (goalId) await get().syncStatus(goalId);
  },

  updateGoal: async (id, patch) => {
    const { data, error } = await supabase
      .from('goal')
      .update(patch)
      .eq('id', id)
      .select()
      .single();
    fail(error);
    set({ goals: get().goals.map((g) => (g.id === id ? (data as GoalRow) : g)) });
  },

  /** Targets and milestones become 'bloomed' at stage 4 (and back, if a mistake is deleted). */
  syncStatus: async (goalId) => {
    const goal = get().goals.find((g) => g.id === goalId);
    const growth = goal && toGrowthGoal(goal);
    if (!goal || !growth) return;
    const next = deriveStatus(growth, stageOf(goal, get().checkins, localDay()));
    if (next !== goal.status) await get().updateGoal(goalId, { status: next });
  },
}));
