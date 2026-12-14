/**
 * Every Supabase call the food module makes. The store is the only caller.
 *
 * The generated Database type does not know the food tables yet (they land in a
 * separate change), so the client is viewed here through a narrow `FoodDb`
 * interface that lists exactly the calls this file makes. When the generated
 * types catch up, the cast below can go and nothing else needs to change.
 *
 * Tables: meals, meal_items, food_goals, saved_meals, food_profile, water_days.
 * View: daily_food_summary (one row per local day with a confirmed meal).
 * RPC: confirm_meal(p_meal_id, p_eaten_at, p_meal_type, p_note, p_items).
 * Storage bucket: meal-photos. Edge Function: analyze-meal.
 */
import { supabase } from '@/lib/supabase';

import { draftFromRow } from './domain/nutrition';
import type { WaterByDay } from './domain/water';
import type {
  AiItem,
  AnalyzeRequest,
  AnalyzeResponse,
  Confidence,
  DraftItem,
  FoodGoals,
  ItemSource,
  Macros,
  Meal,
  MealItemRow,
  MealRow,
  MealSource,
  MealType,
  SavedMeal,
} from './domain/types';

// ---------------------------------------------------------------------------
// Narrow client view

type DbError = { message: string; code?: string } | null;
type Result<T> = { data: T | null; error: DbError };

/** The subset of a PostgREST filter builder this module uses. Thenable like the real one. */
interface Query<T> extends PromiseLike<Result<T>> {
  select<U = T>(columns?: string): Query<U>;
  eq(column: string, value: string | number | boolean): Query<T>;
  in(column: string, values: readonly string[]): Query<T>;
  gte(column: string, value: string | number): Query<T>;
  lt(column: string, value: string | number): Query<T>;
  lte(column: string, value: string | number): Query<T>;
  order(column: string, opts?: { ascending?: boolean; referencedTable?: string }): Query<T>;
  limit(n: number): Query<T>;
  single(): PromiseLike<Result<T extends readonly (infer R)[] ? R : T>>;
  maybeSingle(): PromiseLike<Result<(T extends readonly (infer R)[] ? R : T) | null>>;
}

interface Table<Row, Insert = Partial<Row>> {
  select(columns?: string): Query<Row[]>;
  insert(values: Insert | Insert[]): Query<Row[]>;
  update(values: Partial<Row>): Query<Row[]>;
  upsert(values: Insert | Insert[], opts?: { onConflict?: string }): Query<Row[]>;
  delete(): Query<Row[]>;
}

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** Database row shapes. ai_original and items are jsonb, so they arrive as unknown. */
type MealDbRow = Omit<MealRow, 'photo_paths'> & { photo_paths: string[] | null };
type MealItemDbRow = Omit<MealItemRow, 'ai_original'> & { ai_original: unknown };
type MealWithItemsDbRow = MealDbRow & { meal_items: MealItemDbRow[] | null };
type GoalsDbRow = FoodGoals;
type SavedMealDbRow = { id: string; name: string; items: unknown; created_at: string };
type ProfileDbRow = { user_id: string; timezone: string };
type WaterDbRow = { user_id: string; day: string; ml: number };

type MealInsert = {
  eaten_at: string;
  eaten_tz: string;
  meal_type: MealType;
  source: MealSource;
  status: 'draft';
  photo_paths?: string[];
  note?: string | null;
};
type MealItemInsert = Omit<MealItemRow, 'id'>;
type GoalsInsert = Macros & { effective_from: string };
type SavedMealInsert = { name: string; items: Json };

type ConfirmArgs = {
  p_meal_id: string;
  p_eaten_at: string;
  p_meal_type: MealType;
  p_note: string | null;
  p_items: Json;
};

interface FoodDb {
  from(table: 'meals'): Table<MealWithItemsDbRow, MealInsert>;
  from(table: 'meal_items'): Table<MealItemDbRow, MealItemInsert>;
  from(table: 'food_goals'): Table<GoalsDbRow, GoalsInsert>;
  from(table: 'saved_meals'): Table<SavedMealDbRow, SavedMealInsert>;
  from(table: 'food_profile'): Table<ProfileDbRow, { timezone: string; user_id?: string }>;
  from(table: 'daily_food_summary'): Table<{ day: string }, never>;
  from(table: 'water_days'): Table<WaterDbRow, { user_id: string; day: string; ml: number }>;
  rpc(fn: 'confirm_meal', args: ConfirmArgs): PromiseLike<Result<unknown>>;
  storage: {
    from(bucket: 'meal-photos'): {
      upload(
        path: string,
        body: Blob | ArrayBuffer | Uint8Array,
        opts?: { contentType?: string; upsert?: boolean },
      ): Promise<Result<{ path: string }>>;
      createSignedUrl(path: string, expiresIn: number): Promise<Result<{ signedUrl: string }>>;
      remove(paths: string[]): Promise<Result<unknown>>;
    };
  };
  functions: {
    invoke<T>(
      name: 'analyze-meal',
      opts: { body: AnalyzeRequest },
    ): Promise<{ data: T | null; error: { message?: string } | null }>;
  };
  auth: {
    getUser(): Promise<{ data: { user: { id: string } | null }; error: DbError }>;
  };
}

// The generated Database type lags the food migration; see the header comment.
const db = supabase as unknown as FoodDb;

// ---------------------------------------------------------------------------
// Errors

/** Wrap a PostgREST/storage error in something safe to show. */
const friendly = (what: string, error: { message?: string } | null | undefined): Error => {
  const detail = error?.message ? ` (${error.message})` : '';
  return new Error(`${what}${detail}`);
};

const must = <T>(what: string, r: { data: T | null; error: { message?: string } | null }): T => {
  if (r.error || r.data == null) throw friendly(what, r.error);
  return r.data;
};

// ---------------------------------------------------------------------------
// Row mapping

const CONFIDENCES: readonly Confidence[] = ['low', 'medium', 'high'];
const ITEM_SOURCES: readonly ItemSource[] = ['ai', 'barcode', 'manual'];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const asNumber = (v: unknown, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;
const asString = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);

/** Validate a jsonb ai_original; anything malformed is treated as absent. */
export const parseAiItem = (v: unknown): AiItem | null => {
  if (!isRecord(v) || typeof v.name !== 'string') return null;
  const confidence = CONFIDENCES.find((c) => c === v.confidence) ?? 'medium';
  return {
    name: v.name,
    portion_desc: asString(v.portion_desc),
    grams: asNumber(v.grams),
    kcal: asNumber(v.kcal),
    protein_g: asNumber(v.protein_g),
    carbs_g: asNumber(v.carbs_g),
    fat_g: asNumber(v.fat_g),
    confidence,
  };
};

const toItemRow = (r: MealItemDbRow): MealItemRow => ({
  id: r.id,
  meal_id: r.meal_id,
  name: r.name,
  portion_desc: r.portion_desc,
  grams: r.grams,
  kcal: r.kcal,
  protein_g: r.protein_g,
  carbs_g: r.carbs_g,
  fat_g: r.fat_g,
  confidence: r.confidence,
  item_source: r.item_source,
  barcode: r.barcode,
  ai_original: parseAiItem(r.ai_original),
  position: r.position,
});

export const toMeal = (r: MealWithItemsDbRow): Meal => {
  const { meal_items, ...row } = r;
  return {
    ...row,
    photo_paths: row.photo_paths ?? [],
    items: (meal_items ?? []).map(toItemRow).sort((a, b) => a.position - b.position),
  };
};

type SavedItem = SavedMeal['items'][number];

const parseSavedItem = (v: unknown): SavedItem | null => {
  if (!isRecord(v) || typeof v.name !== 'string') return null;
  return {
    name: v.name,
    portion_desc: typeof v.portion_desc === 'string' ? v.portion_desc : null,
    grams: typeof v.grams === 'number' ? v.grams : null,
    kcal: asNumber(v.kcal),
    protein_g: asNumber(v.protein_g),
    carbs_g: asNumber(v.carbs_g),
    fat_g: asNumber(v.fat_g),
    confidence: CONFIDENCES.find((c) => c === v.confidence) ?? null,
    item_source: ITEM_SOURCES.find((s) => s === v.item_source) ?? 'manual',
    barcode: typeof v.barcode === 'string' ? v.barcode : null,
  };
};

export const toSavedMeal = (r: SavedMealDbRow): SavedMeal => ({
  id: r.id,
  name: r.name,
  items: Array.isArray(r.items)
    ? r.items.map(parseSavedItem).filter((i): i is SavedItem => i !== null)
    : [],
  created_at: r.created_at,
});

/** Draft items → the jsonb payload confirm_meal expects (and meal_items columns). */
export const itemsPayload = (items: readonly DraftItem[]): Json =>
  items.map((it, position) => ({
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
  }));

export const savedItemsPayload = (items: readonly DraftItem[]): Json =>
  items.map((it) => ({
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
  }));

/** Saved-meal items back into drafts for re-logging. */
export const savedToDrafts = (saved: SavedMeal): DraftItem[] =>
  saved.items.map((it, i) =>
    draftFromRow({
      ...it,
      id: `saved-${saved.id}-${i}`,
      meal_id: '',
      ai_original: null,
      position: i,
    }),
  );

// ---------------------------------------------------------------------------
// Queries

const MEAL_SELECT = '*, meal_items(*)';

export const currentUserId = async (): Promise<string> => {
  const { data, error } = await db.auth.getUser();
  if (error || !data.user) throw friendly('You need to be signed in', error);
  return data.user.id;
};

/** Meals (with items) eaten in [fromIso, toIso), newest first. */
export const fetchMeals = async (fromIso: string, toIso: string): Promise<Meal[]> => {
  const r = await db
    .from('meals')
    .select(MEAL_SELECT)
    .gte('eaten_at', fromIso)
    .lt('eaten_at', toIso)
    .order('eaten_at', { ascending: false });
  return must('Couldn’t load your meals', r).map(toMeal);
};

export const fetchMeal = async (mealId: string): Promise<Meal> => {
  const r = await db.from('meals').select(MEAL_SELECT).eq('id', mealId).single();
  return toMeal(must('Couldn’t load that meal', r));
};

/** The goals in force today: the latest effective_from. */
export const fetchGoals = async (): Promise<FoodGoals | null> => {
  const r = await db
    .from('food_goals')
    .select('*')
    .order('effective_from', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (r.error) throw friendly('Couldn’t load your targets', r.error);
  return r.data;
};

export const upsertGoals = async (goals: Macros, effectiveFrom: string): Promise<FoodGoals> => {
  const r = await db
    .from('food_goals')
    .upsert({ ...goals, effective_from: effectiveFrom }, { onConflict: 'user_id,effective_from' })
    .select()
    .single();
  return must('Couldn’t save your targets', r);
};

export const upsertTimezone = async (timezone: string): Promise<void> => {
  const userId = await currentUserId();
  const r = await db
    .from('food_profile')
    .upsert({ user_id: userId, timezone }, { onConflict: 'user_id' });
  if (r.error) throw friendly('Couldn’t save your timezone', r.error);
};

/** Start a draft meal. `eatenTz` is the IANA zone it was eaten in (the device's, at logging time). */
export const insertDraft = async (
  source: MealSource,
  eatenAt: string,
  mealType: MealType,
  eatenTz: string,
): Promise<Meal> => {
  const r = await db
    .from('meals')
    .insert({
      eaten_at: eatenAt,
      eaten_tz: eatenTz,
      meal_type: mealType,
      source,
      status: 'draft',
      photo_paths: [],
    })
    .select(MEAL_SELECT)
    .single();
  return toMeal(must('Couldn’t start a new meal', r));
};

export const setPhotoPaths = async (mealId: string, photoPaths: string[]): Promise<void> => {
  const r = await db.from('meals').update({ photo_paths: photoPaths }).eq('id', mealId);
  if (r.error) throw friendly('Couldn’t attach the photo', r.error);
};

export type ConfirmPatch = {
  eaten_at: string;
  meal_type: MealType;
  note: string | null;
  items: readonly DraftItem[];
};

/** Replace the items and mark the meal confirmed, atomically, via the confirm_meal RPC. */
export const confirmMeal = async (mealId: string, patch: ConfirmPatch): Promise<Meal> => {
  const r = await db.rpc('confirm_meal', {
    p_meal_id: mealId,
    p_eaten_at: patch.eaten_at,
    p_meal_type: patch.meal_type,
    p_note: patch.note,
    p_items: itemsPayload(patch.items),
  });
  if (r.error) throw friendly('Couldn’t save the meal', r.error);
  return fetchMeal(mealId);
};

/**
 * Delete a meal and its photos. The photos go first, best effort: a failed
 * removal must not block the delete (the row is what the user sees), and the
 * bucket's own-folder policy means nothing else can be hit by mistake.
 */
export const deleteMeal = async (mealId: string, photoPaths: readonly string[]): Promise<void> => {
  if (photoPaths.length > 0) {
    try {
      await db.storage.from('meal-photos').remove([...photoPaths]);
    } catch {
      // Orphaned objects are tolerable; a stuck meal is not.
    }
  }
  const r = await db.from('meals').delete().eq('id', mealId);
  if (r.error) throw friendly('Couldn’t delete the meal', r.error);
};

export const fetchSavedMeals = async (): Promise<SavedMeal[]> => {
  const r = await db.from('saved_meals').select('*').order('created_at', { ascending: false });
  return must('Couldn’t load your saved meals', r).map(toSavedMeal);
};

export const insertSavedMeal = async (
  name: string,
  items: readonly DraftItem[],
): Promise<SavedMeal> => {
  const r = await db
    .from('saved_meals')
    .insert({ name, items: savedItemsPayload(items) })
    .select()
    .single();
  return toSavedMeal(must('Couldn’t save that meal', r));
};

export const deleteSavedMeal = async (savedId: string): Promise<void> => {
  const r = await db.from('saved_meals').delete().eq('id', savedId);
  if (r.error) throw friendly('Couldn’t remove the saved meal', r.error);
};

/** The local days in [fromDay, toDay] with at least one confirmed meal, for the year garden. */
export const fetchWrittenDays = async (fromDay: string, toDay: string): Promise<string[]> => {
  const r = await db
    .from('daily_food_summary')
    .select('day')
    .gte('day', fromDay)
    .lte('day', toDay)
    .order('day', { ascending: true });
  return must('Couldn’t load your days', r).map((row) => row.day);
};

/** Water totals for the local days in [fromDay, toDay], as day → ml. */
export const fetchWater = async (fromDay: string, toDay: string): Promise<WaterByDay> => {
  const r = await db.from('water_days').select('day, ml').gte('day', fromDay).lte('day', toDay);
  const rows = must('Couldn’t load your water', r);
  return Object.fromEntries(rows.map((row) => [row.day, row.ml]));
};

/** Set one day's total. */
export const upsertWater = async (day: string, ml: number): Promise<void> => {
  const userId = await currentUserId();
  const r = await db
    .from('water_days')
    .upsert({ user_id: userId, day, ml }, { onConflict: 'user_id,day' });
  if (r.error) throw friendly('Couldn’t save your water', r.error);
};

// ---------------------------------------------------------------------------
// Storage and functions

export const photoPath = (userId: string, mealId: string, index: number) =>
  `${userId}/${mealId}/${index}.jpg`;

/** Upload a local JPEG; returns the storage path (bucket-relative). */
export const uploadPhoto = async (localUri: string, path: string): Promise<string> => {
  const response = await fetch(localUri);
  if (!response.ok) throw new Error('Couldn’t read the photo');
  const body = await response.arrayBuffer();
  const r = await db.storage
    .from('meal-photos')
    .upload(path, body, { contentType: 'image/jpeg', upsert: true });
  return must('Couldn’t upload the photo', r).path;
};

export const SIGNED_URL_TTL_S = 60 * 60;

export const signedPhotoUrl = async (path: string): Promise<string> => {
  const r = await db.storage.from('meal-photos').createSignedUrl(path, SIGNED_URL_TTL_S);
  return must('Couldn’t open the photo', r).signedUrl;
};

export const analyzeMeal = async (req: AnalyzeRequest): Promise<AnalyzeResponse> => {
  const { data, error } = await db.functions.invoke<AnalyzeResponse>('analyze-meal', {
    body: req,
  });
  if (error || !data) throw new Error('Couldn’t read that meal just now. Try again?');
  return data;
};
