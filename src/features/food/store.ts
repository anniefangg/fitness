/**
 * Food store. The screens talk only to this; it talks to Supabase through db.ts.
 * Every method rejects with an Error whose message is safe to show.
 */
import { create } from 'zustand';

import * as real from './db';
import * as fake from './demo/db';
import { isDemo } from './demo/isDemo';
import { parseOpenFoodFacts } from './domain/barcode';
import { addDays, deviceTimeZone, guessMealType, localDayOf, startOfDayIso } from './domain/day';
import type {
  AnalyzeRequest,
  AnalyzeResponse,
  BarcodeProduct,
  DraftItem,
  Macros,
  Meal,
  MealSource,
  MealType,
  SavedMeal,
} from './domain/types';
import { DEFAULT_GOALS } from './domain/types';
import { nextWater, type WaterByDay } from './domain/water';
import { softError } from './format';

/** Demo mode swaps Supabase for the seeded in-memory module; both share db.ts's shape. */
const db: typeof real = isDemo ? fake : real;

export type MealPatch = {
  eaten_at: string; // ISO
  meal_type: MealType;
  note: string | null;
  items: DraftItem[];
};

export type FoodState = {
  goals: Macros;
  /** Confirmed and draft meals for the loaded window (last 35 local days). */
  meals: Meal[];
  saved: SavedMeal[];
  /** Water for the loaded window, as local day → ml. */
  water: WaterByDay;
  /** Local days with a confirmed meal, as the server last listed them, for the year garden. */
  writtenDays: string[];
  loaded: boolean;
  error: string | null;

  load: () => Promise<void>;
  reset: () => void;
  setGoals: (goals: Macros) => Promise<void>;
  /** Load one local day's meals when it lies before the loaded window (a day opened from the garden). */
  ensureDay: (day: string) => Promise<void>;
  /** Fetch the written days in [fromDay, toDay] for the year garden. Quietly keeps the old list on failure. */
  loadWrittenDays: (fromDay: string, toDay: string) => Promise<void>;
  /** Add (or, with a negative delta, take back) water on a local day. */
  addWater: (day: string, deltaMl: number) => Promise<void>;

  /** Insert a draft meal row and return its id. */
  createDraft: (source: MealSource, eatenAt?: string) => Promise<string>;
  /** Upload one resized JPEG to meal-photos/{user}/{meal}/{n}.jpg; returns the storage path. */
  uploadPhoto: (mealId: string, localUri: string, index: number) => Promise<string>;
  /** Call the analyze-meal Edge Function. */
  analyze: (req: AnalyzeRequest) => Promise<AnalyzeResponse>;
  /** Save items and mark the meal confirmed. */
  confirmMeal: (mealId: string, patch: MealPatch) => Promise<void>;
  /** Edit an already-confirmed meal. */
  updateMeal: (mealId: string, patch: MealPatch) => Promise<void>;
  deleteMeal: (mealId: string) => Promise<void>;
  discardDraft: (mealId: string) => Promise<void>;

  saveFavourite: (mealId: string, name: string) => Promise<void>;
  removeFavourite: (savedId: string) => Promise<void>;
  /** Re-log a saved meal (or a past meal) as a new confirmed meal; returns the new meal id. */
  relog: (items: DraftItem[], mealType: MealType, eatenAt?: string) => Promise<string>;

  /** Open Food Facts lookup; null when not found. No auth needed. */
  lookupBarcode: (barcode: string) => Promise<BarcodeProduct | null>;
  /** Signed URL for a private photo path (cached for the session). */
  photoUrl: (path: string) => Promise<string>;
};

/** Five weeks: the week page needs seven days, the days page all thirty-five. */
export const LOAD_DAYS = 35;
export const OFF_FIELDS =
  'product_name,product_name_en,generic_name,brands,nutriments,serving_quantity';
export const OFF_USER_AGENT = 'AnnieLifeOS/0.1 (personal)';

/** Signed photo URLs for this session, with the instant each one expires. Cleared on reset. */
const urlCache = new Map<string, { url: string; expiresAt: number }>();
/** Refetch a signed URL once fewer than this many ms remain, so a cached one never 403s mid-view. */
export const SIGNED_URL_REFRESH_MARGIN_MS = 5 * 60 * 1000;

const message = (e: unknown, fallback: string) =>
  e instanceof Error && e.message ? e.message : fallback;

/** Keep the list newest-first by eaten_at, matching what load() returns. */
const byEatenDesc = (a: Meal, b: Meal) =>
  a.eaten_at < b.eaten_at ? 1 : a.eaten_at > b.eaten_at ? -1 : 0;

const upsertMeal = (meals: Meal[], meal: Meal): Meal[] =>
  [...meals.filter((m) => m.id !== meal.id), meal].sort(byEatenDesc);

/**
 * Merge a fresh server window into the local list: the server wins by id, and
 * local drafts it doesn't know about yet (still being created or uploaded to)
 * are kept rather than dropped.
 */
export const mergeLoaded = (local: readonly Meal[], fromServer: readonly Meal[]): Meal[] => {
  const serverIds = new Set(fromServer.map((m) => m.id));
  const inFlight = local.filter((m) => m.status === 'draft' && !serverIds.has(m.id));
  return [...fromServer, ...inFlight].sort(byEatenDesc);
};

/** A locally patched copy of a meal, for optimistic updates before the server answers. */
const applyPatch = (meal: Meal, patch: MealPatch, status: Meal['status']): Meal => ({
  ...meal,
  eaten_at: patch.eaten_at,
  meal_type: patch.meal_type,
  note: patch.note,
  status,
  items: patch.items.map((it, position) => ({
    id: it.local_id,
    meal_id: meal.id,
    name: it.name,
    portion_desc: it.portion_desc,
    grams: it.grams,
    kcal: it.kcal,
    protein_g: it.protein_g,
    carbs_g: it.carbs_g,
    fat_g: it.fat_g,
    confidence: it.confidence,
    item_source: it.item_source,
    barcode: it.barcode,
    ai_original: it.ai_original,
    position,
  })),
});

export const useFood = create<FoodState>((set, get) => ({
  goals: { ...DEFAULT_GOALS },
  meals: [],
  saved: [],
  water: {},
  writtenDays: [],
  loaded: false,
  error: null,

  reset: () => {
    urlCache.clear();
    set({
      goals: { ...DEFAULT_GOALS },
      meals: [],
      saved: [],
      water: {},
      writtenDays: [],
      loaded: false,
      error: null,
    });
  },

  load: async () => {
    const tz = deviceTimeZone();
    const now = new Date().toISOString();
    const today = localDayOf(now, tz);
    const firstDay = addDays(today, -(LOAD_DAYS - 1));
    const from = startOfDayIso(firstDay, tz);
    const to = startOfDayIso(addDays(today, 1), tz);
    try {
      const [goals, meals, saved, water] = await Promise.all([
        db.fetchGoals(),
        db.fetchMeals(from, to),
        db.fetchSavedMeals(),
        db.fetchWater(firstDay, today),
      ]);
      set({
        goals: goals
          ? {
              kcal: goals.kcal,
              protein_g: goals.protein_g,
              carbs_g: goals.carbs_g,
              fat_g: goals.fat_g,
            }
          : { ...DEFAULT_GOALS },
        meals: mergeLoaded(get().meals, meals),
        saved,
        water,
        loaded: true,
        error: null,
      });
    } catch (e) {
      set({ error: softError(message(e, 'Couldn’t load your food log')), loaded: true });
      return;
    }
    // Best effort: the timezone only helps server-side reports.
    db.upsertTimezone(tz).catch(() => undefined);
  },

  setGoals: async (goals) => {
    const previous = get().goals;
    set({ goals });
    try {
      await db.upsertGoals(goals, localDayOf(new Date().toISOString(), deviceTimeZone()));
    } catch (e) {
      set({ goals: previous });
      throw e;
    }
  },

  ensureDay: async (day) => {
    const tz = deviceTimeZone();
    const today = localDayOf(new Date().toISOString(), tz);
    if (day >= addDays(today, -(LOAD_DAYS - 1))) return;
    const meals = await db.fetchMeals(startOfDayIso(day, tz), startOfDayIso(addDays(day, 1), tz));
    set({ meals: meals.reduce(upsertMeal, get().meals) });
  },

  loadWrittenDays: async (fromDay, toDay) => {
    try {
      set({ writtenDays: await db.fetchWrittenDays(fromDay, toDay) });
    } catch {
      // The garden then shows what the loaded window knows; the days page says nothing more.
    }
  },

  addWater: async (day, deltaMl) => {
    const before = get().water[day] ?? 0;
    const ml = nextWater(before, deltaMl);
    if (ml === before) return;
    set({ water: { ...get().water, [day]: ml } });
    try {
      await db.upsertWater(day, ml);
    } catch (e) {
      // Take back only this tap, so taps that landed meanwhile are kept.
      const now = get().water[day] ?? 0;
      set({ water: { ...get().water, [day]: nextWater(now, before - ml) } });
      throw e;
    }
  },

  createDraft: async (source, eatenAt) => {
    const at = eatenAt ?? new Date().toISOString();
    const tz = deviceTimeZone();
    const meal = await db.insertDraft(source, at, guessMealType(at, tz), tz);
    set({ meals: upsertMeal(get().meals, meal) });
    return meal.id;
  },

  uploadPhoto: async (mealId, localUri, index) => {
    const userId = await db.currentUserId();
    const path = await db.uploadPhoto(localUri, db.photoPath(userId, mealId, index));
    const meal = get().meals.find((m) => m.id === mealId);
    const photoPaths = meal ? [...meal.photo_paths.filter((p) => p !== path), path] : [path];
    await db.setPhotoPaths(mealId, photoPaths);
    if (meal) set({ meals: upsertMeal(get().meals, { ...meal, photo_paths: photoPaths }) });
    return path;
  },

  analyze: (req) => db.analyzeMeal(req),

  confirmMeal: async (mealId, patch) => {
    const before = get().meals;
    const existing = before.find((m) => m.id === mealId);
    if (existing) set({ meals: upsertMeal(before, applyPatch(existing, patch, 'confirmed')) });
    try {
      const meal = await db.confirmMeal(mealId, patch);
      set({ meals: upsertMeal(get().meals, meal) });
    } catch (e) {
      set({ meals: before });
      throw e;
    }
  },

  updateMeal: async (mealId, patch) => {
    // Editing re-runs confirm_meal: it replaces the items and keeps the meal confirmed.
    await get().confirmMeal(mealId, patch);
  },

  deleteMeal: async (mealId) => {
    const before = get().meals;
    const photoPaths = before.find((m) => m.id === mealId)?.photo_paths ?? [];
    set({ meals: before.filter((m) => m.id !== mealId) });
    try {
      await db.deleteMeal(mealId, photoPaths);
    } catch (e) {
      set({ meals: before });
      throw e;
    }
  },

  discardDraft: async (mealId) => {
    const meal = get().meals.find((m) => m.id === mealId);
    if (meal && meal.status !== 'draft') throw new Error('Only drafts can be discarded');
    await get().deleteMeal(mealId);
  },

  saveFavourite: async (mealId, name) => {
    const meal = get().meals.find((m) => m.id === mealId);
    if (!meal) throw new Error('That meal isn’t loaded');
    const items = meal.items.map((row) => ({
      local_id: row.id,
      name: row.name,
      portion_desc: row.portion_desc,
      grams: row.grams,
      kcal: row.kcal,
      protein_g: row.protein_g,
      carbs_g: row.carbs_g,
      fat_g: row.fat_g,
      confidence: row.confidence,
      item_source: row.item_source,
      barcode: row.barcode,
      ai_original: row.ai_original,
      scale: 1,
    }));
    const saved = await db.insertSavedMeal(name.trim() || 'Saved meal', items);
    set({ saved: [saved, ...get().saved.filter((s) => s.id !== saved.id)] });
  },

  removeFavourite: async (savedId) => {
    const before = get().saved;
    set({ saved: before.filter((s) => s.id !== savedId) });
    try {
      await db.deleteSavedMeal(savedId);
    } catch (e) {
      set({ saved: before });
      throw e;
    }
  },

  relog: async (items, mealType, eatenAt) => {
    const at = eatenAt ?? new Date().toISOString();
    const draft = await db.insertDraft('relog', at, mealType, deviceTimeZone());
    try {
      const meal = await db.confirmMeal(draft.id, {
        eaten_at: at,
        meal_type: mealType,
        note: null,
        // A re-log is a copy the user vouched for: no AI provenance or confidence
        // travels with it. Barcode items keep their source (the barcode is still true).
        items: items.map((it) => ({
          ...it,
          item_source: it.item_source === 'barcode' ? 'barcode' : 'manual',
          confidence: null,
          ai_original: null,
        })),
      });
      set({ meals: upsertMeal(get().meals, meal) });
      return meal.id;
    } catch (e) {
      // Don't leave an empty draft behind (it has no photos).
      await db.deleteMeal(draft.id, []).catch(() => undefined);
      throw e;
    }
  },

  lookupBarcode: async (barcode) => {
    const code = barcode.replace(/\D/g, '');
    if (!code) return null;
    let res: Response;
    try {
      res = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`,
        { headers: { 'User-Agent': OFF_USER_AGENT, Accept: 'application/json' } },
      );
    } catch {
      throw new Error('Couldn’t reach Open Food Facts. Are you online?');
    }
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Open Food Facts isn’t answering right now');
    const json: unknown = await res.json();
    return parseOpenFoodFacts(json, code);
  },

  photoUrl: async (path) => {
    const now = Date.now();
    const cached = urlCache.get(path);
    if (cached && cached.expiresAt - now >= SIGNED_URL_REFRESH_MARGIN_MS) return cached.url;
    const url = await db.signedPhotoUrl(path);
    urlCache.set(path, { url, expiresAt: now + db.SIGNED_URL_TTL_S * 1000 });
    return url;
  },
}));
