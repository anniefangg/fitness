/**
 * In-memory stand-in for db.ts, used when EXPO_PUBLIC_DEMO=1. Same exports,
 * same signatures; the store picks one or the other at import time. Data is
 * seeded from seed.ts and lives for the session. Small artificial delays keep
 * loading states visible.
 */
import type {
  AnalyzeRequest,
  AnalyzeResponse,
  DraftItem,
  FoodGoals,
  Macros,
  Meal,
  MealSource,
  MealType,
  SavedMeal,
} from '../domain/types';
import { guessMealType, localDayOf } from '../domain/day';
import { daySeed } from '../domain/garden';
import type { WaterByDay } from '../domain/water';

import { buildSeed, DEMO_TZ, DEMO_USER_ID } from './seed';

// Pure row helpers are shared with the real module (they touch no IO).
export {
  itemsPayload,
  parseAiItem,
  savedItemsPayload,
  savedToDrafts,
  toMeal,
  toSavedMeal,
  SIGNED_URL_TTL_S,
  photoPath,
} from '../db';
export type { ConfirmPatch } from '../db';

type ConfirmPatchShape = {
  eaten_at: string;
  meal_type: MealType;
  note: string | null;
  items: readonly DraftItem[];
};

// ---------------------------------------------------------------------------
// State

const seed = buildSeed();
let meals: Meal[] = seed.meals;
let goals: FoodGoals | null = seed.goals;
let saved: SavedMeal[] = seed.saved;
let water: Record<string, number> = { ...seed.water };
let counter = 0;

const nextId = (prefix: string) => {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
};

const DELAY_MS = 150;
const ANALYZE_DELAY_MS = 350;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

const findMeal = (mealId: string, what: string): Meal => {
  const meal = meals.find((m) => m.id === mealId);
  if (!meal) throw new Error(`${what} (not found)`);
  return meal;
};

const byEatenDesc = (a: Meal, b: Meal) =>
  a.eaten_at < b.eaten_at ? 1 : a.eaten_at > b.eaten_at ? -1 : 0;

// ---------------------------------------------------------------------------
// Queries

export const currentUserId = async (): Promise<string> => DEMO_USER_ID;

/** Meals (with items) eaten in [fromIso, toIso), newest first. */
export const fetchMeals = async (fromIso: string, toIso: string): Promise<Meal[]> => {
  await wait(DELAY_MS);
  return clone(meals.filter((m) => m.eaten_at >= fromIso && m.eaten_at < toIso).sort(byEatenDesc));
};

export const fetchMeal = async (mealId: string): Promise<Meal> => {
  await wait(DELAY_MS);
  return clone(findMeal(mealId, 'Couldn’t load that meal'));
};

export const fetchGoals = async (): Promise<FoodGoals | null> => {
  await wait(DELAY_MS);
  return goals ? clone(goals) : null;
};

export const upsertGoals = async (next: Macros, effectiveFrom: string): Promise<FoodGoals> => {
  await wait(DELAY_MS);
  goals = { id: goals?.id ?? 'demo-goals', effective_from: effectiveFrom, ...next };
  return clone(goals);
};

export const upsertTimezone = async (_timezone: string): Promise<void> => {
  await wait(DELAY_MS);
};

export const insertDraft = async (
  source: MealSource,
  eatenAt: string,
  mealType: MealType,
  eatenTz: string,
): Promise<Meal> => {
  await wait(DELAY_MS);
  const now = new Date().toISOString();
  const meal: Meal = {
    id: nextId('demo-meal'),
    eaten_at: eatenAt,
    eaten_tz: eatenTz,
    meal_type: mealType,
    source,
    status: 'draft',
    photo_paths: [],
    note: null,
    created_at: now,
    updated_at: now,
    items: [],
  };
  meals = [...meals, meal];
  return clone(meal);
};

export const setPhotoPaths = async (mealId: string, photoPaths: string[]): Promise<void> => {
  await wait(DELAY_MS);
  const meal = findMeal(mealId, 'Couldn’t attach the photo');
  meals = meals.map((m) =>
    m === meal ? { ...m, photo_paths: [...photoPaths], updated_at: new Date().toISOString() } : m,
  );
};

/** Replace the items and mark the meal confirmed, like the confirm_meal RPC. */
export const confirmMeal = async (mealId: string, patch: ConfirmPatchShape): Promise<Meal> => {
  await wait(DELAY_MS);
  const meal = findMeal(mealId, 'Couldn’t save the meal');
  const confirmed: Meal = {
    ...meal,
    eaten_at: patch.eaten_at,
    meal_type: patch.meal_type,
    note: patch.note,
    status: 'confirmed',
    updated_at: new Date().toISOString(),
    items: patch.items.map((it, position) => ({
      id: `${mealId}-i${position}-${counter}`,
      meal_id: mealId,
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
      ai_original: it.ai_original ? { ...it.ai_original } : null,
      position,
    })),
  };
  counter += 1;
  meals = meals.map((m) => (m.id === mealId ? confirmed : m));
  return clone(confirmed);
};

/** No bucket in demo, so there are no photos to remove first. */
export const deleteMeal = async (mealId: string, _photoPaths: readonly string[]): Promise<void> => {
  await wait(DELAY_MS);
  meals = meals.filter((m) => m.id !== mealId);
};

export const fetchSavedMeals = async (): Promise<SavedMeal[]> => {
  await wait(DELAY_MS);
  return clone([...saved].sort((a, b) => (a.created_at < b.created_at ? 1 : -1)));
};

export const insertSavedMeal = async (
  name: string,
  items: readonly DraftItem[],
): Promise<SavedMeal> => {
  await wait(DELAY_MS);
  const row: SavedMeal = {
    id: nextId('demo-saved'),
    name,
    items: items.map((it) => ({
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
    })),
    created_at: new Date().toISOString(),
  };
  saved = [row, ...saved];
  return clone(row);
};

export const deleteSavedMeal = async (savedId: string): Promise<void> => {
  await wait(DELAY_MS);
  saved = saved.filter((s) => s.id !== savedId);
};

// ---------------------------------------------------------------------------
// Storage and functions

/** No bucket in demo: the local uri is the stored "path" and renders directly. */
/**
 * Written days for the year garden. The seed only holds a fortnight of meals, so earlier
 * days are filled in by a fixed pattern (about two days in three) to give the demo garden
 * a year's growth. Those earlier days have no meals behind them: opening one shows an
 * empty page. Demo only.
 */
export const fetchWrittenDays = async (fromDay: string, toDay: string): Promise<string[]> => {
  await wait(DELAY_MS);
  const real = new Set(
    meals.filter((m) => m.status === 'confirmed').map((m) => localDayOf(m.eaten_at, m.eaten_tz)),
  );
  const firstReal = [...real].sort()[0] ?? toDay;
  const days: string[] = [];
  const end = Date.parse(`${toDay}T00:00:00Z`);
  for (let ms = Date.parse(`${fromDay}T00:00:00Z`); ms <= end; ms += 86_400_000) {
    const day = new Date(ms).toISOString().slice(0, 10);
    if (day >= firstReal ? real.has(day) : daySeed(day) % 3 !== 0) days.push(day);
  }
  return days;
};

export const fetchWater = async (fromDay: string, toDay: string): Promise<WaterByDay> => {
  await wait(DELAY_MS);
  return Object.fromEntries(
    Object.entries(water).filter(([day]) => day >= fromDay && day <= toDay),
  );
};

export const upsertWater = async (day: string, ml: number): Promise<void> => {
  await wait(DELAY_MS);
  water = { ...water, [day]: ml };
};

export const uploadPhoto = async (localUri: string, _path: string): Promise<string> => {
  await wait(DELAY_MS);
  return localUri;
};

/** Seeded paths are already public image URLs; local uris display as they are. */
export const signedPhotoUrl = async (path: string): Promise<string> => path;

type Guess = {
  name: string;
  portion_desc: string;
  grams: number;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  confidence: 'low' | 'medium' | 'high';
};

const EGG_GUESS: Guess[] = [
  {
    name: 'Scrambled eggs',
    portion_desc: '2 large eggs',
    grams: 110,
    kcal: 200,
    protein_g: 14,
    carbs_g: 1.5,
    fat_g: 15,
    confidence: 'high',
  },
  {
    name: 'Sourdough toast',
    portion_desc: '1 thick slice',
    grams: 45,
    kcal: 120,
    protein_g: 4,
    carbs_g: 23,
    fat_g: 0.8,
    confidence: 'medium',
  },
  {
    name: 'Butter',
    portion_desc: 'spread thinly',
    grams: 8,
    kcal: 60,
    protein_g: 0,
    carbs_g: 0,
    fat_g: 6.5,
    confidence: 'low',
  },
];

const DEFAULT_GUESS: Guess[] = [
  {
    name: 'Grilled chicken thigh',
    portion_desc: '2 thighs, skin off',
    grams: 160,
    kcal: 290,
    protein_g: 38,
    carbs_g: 0,
    fat_g: 14,
    confidence: 'medium',
  },
  {
    name: 'Basmati rice',
    portion_desc: '1 cup cooked',
    grams: 180,
    kcal: 220,
    protein_g: 5,
    carbs_g: 48,
    fat_g: 0.5,
    confidence: 'medium',
  },
  {
    name: 'Mixed salad',
    portion_desc: 'side portion',
    grams: 90,
    kcal: 25,
    protein_g: 1.5,
    carbs_g: 3.5,
    fat_g: 0.3,
    confidence: 'high',
  },
  {
    name: 'Olive oil (hidden)',
    portion_desc: 'about 1 tbsp',
    grams: 12,
    kcal: 105,
    protein_g: 0,
    carbs_g: 0,
    fat_g: 12,
    confidence: 'low',
  },
];

const LATTE_GUESS: Guess[] = [
  {
    name: 'Latte',
    portion_desc: 'regular, 12 oz',
    grams: 350,
    kcal: 190,
    protein_g: 10,
    carbs_g: 15,
    fat_g: 10,
    confidence: 'medium',
  },
  {
    name: 'Almond croissant',
    portion_desc: '1',
    grams: 90,
    kcal: 390,
    protein_g: 8,
    carbs_g: 40,
    fat_g: 22,
    confidence: 'medium',
  },
  {
    name: 'Sugar',
    portion_desc: '1 sachet',
    grams: 4,
    kcal: 16,
    protein_g: 0,
    carbs_g: 4,
    fat_g: 0,
    confidence: 'low',
  },
];

/** A plausible, deterministic analysis. Text with "egg" gets an egg breakfast; "latte" asks about the milk. */
export const analyzeMeal = async (req: AnalyzeRequest): Promise<AnalyzeResponse> => {
  await wait(ANALYZE_DELAY_MS);
  const text = `${req.text ?? ''} ${req.hint ?? ''}`.toLowerCase();
  const items = text.includes('latte')
    ? LATTE_GUESS
    : text.includes('egg')
      ? EGG_GUESS
      : DEFAULT_GUESS;
  return {
    items: items.map((it) => ({ ...it })),
    meal_type_guess: guessMealType(new Date().toISOString(), DEMO_TZ),
    clarifying_question: text.includes('latte')
      ? 'Was that whole, semi-skimmed or oat milk? It changes the fat quite a bit.'
      : null,
  };
};
