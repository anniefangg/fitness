/**
 * Food module types. The single contract shared by the domain maths, the store,
 * the screens and the Edge Function client. Mirrors the Supabase schema in
 * supabase/migrations/*_food.sql. No `any` anywhere in this module.
 */

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export const MEAL_TYPES: readonly MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export type MealSource = 'photo' | 'text' | 'barcode' | 'manual' | 'relog';
export type MealStatus = 'draft' | 'confirmed';
export type Confidence = 'low' | 'medium' | 'high';
export type ItemSource = 'ai' | 'barcode' | 'manual';

/** Macros for a portion. Grams of protein/carbs/fat; kcal is stored, not derived. */
export type Macros = {
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
};

export const EMPTY_MACROS: Macros = { kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0 };

/** The AI's untouched estimate for one item, as returned by `analyze-meal`. */
export type AiItem = Macros & {
  name: string;
  portion_desc: string;
  grams: number;
  confidence: Confidence;
};

export type AnalyzeResponse = {
  items: AiItem[];
  meal_type_guess: MealType;
  clarifying_question: string | null;
};

export type AnalyzeRequest = {
  meal_id: string;
  photo_paths?: string[];
  text?: string;
  hint?: string;
};

/** One row of meal_items as the app sees it (no user_id: RLS scopes rows). */
export type MealItemRow = Macros & {
  id: string;
  meal_id: string;
  name: string;
  portion_desc: string | null;
  grams: number | null;
  confidence: Confidence | null;
  item_source: ItemSource;
  barcode: string | null;
  ai_original: AiItem | null;
  position: number;
};

export type MealRow = {
  id: string;
  eaten_at: string; // ISO timestamptz
  /** IANA zone the meal was eaten in; its local day is computed here, not on the device. */
  eaten_tz: string;
  meal_type: MealType;
  source: MealSource;
  status: MealStatus;
  photo_paths: string[];
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type Meal = MealRow & { items: MealItemRow[] };

/** A draft item while editing: ids are local until confirm. */
export type DraftItem = Macros & {
  local_id: string;
  name: string;
  portion_desc: string | null;
  grams: number | null;
  confidence: Confidence | null;
  item_source: ItemSource;
  barcode: string | null;
  ai_original: AiItem | null;
  /** Portion multiplier applied by chips, relative to `base`; 1 means untouched. */
  scale: number;
  /**
   * The frozen as-loaded portion the chips and the grams field scale from: the AI's
   * estimate, the barcode/manual values, or the saved row. Absent on hand-built
   * items; scaleItem then freezes the item itself as the base on first use.
   */
  base?: Macros & { grams: number | null };
};

export type FoodGoals = Macros & {
  id: string;
  effective_from: string; // YYYY-MM-DD
};

export const DEFAULT_GOALS: Macros = { kcal: 1900, protein_g: 120, carbs_g: 200, fat_g: 65 };

export type SavedMeal = {
  id: string;
  name: string;
  items: Omit<DraftItem, 'local_id' | 'scale' | 'ai_original' | 'base'>[];
  created_at: string;
};

export type DaySummary = Macros & {
  day: string; // YYYY-MM-DD, local
  meal_count: number;
};

export type WeekSummary = {
  days: DaySummary[]; // exactly 7, oldest first, zero-filled
  average: Macros; // over days with at least one meal; EMPTY_MACROS if none
  loggedDays: number;
  /** Macro split of the week's average, as fractions summing to 1 (or all 0). */
  split: { protein: number; carbs: number; fat: number };
};

/** Open Food Facts product, already normalised to per-100g values. */
export type BarcodeProduct = {
  barcode: string;
  name: string;
  brand: string | null;
  per100g: Macros;
  serving_g: number | null;
};
