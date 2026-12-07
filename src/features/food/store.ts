/**
 * Food store. The screens talk only to this; it talks to Supabase through db.ts.
 * Every method rejects with an Error whose message is safe to show.
 */
import { create } from 'zustand';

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

export type MealPatch = {
  eaten_at: string; // ISO
  meal_type: MealType;
  note: string | null;
  items: DraftItem[];
};

export type FoodState = {
  goals: Macros;
  /** Confirmed and draft meals for the loaded window (last 14 local days). */
  meals: Meal[];
  saved: SavedMeal[];
  loaded: boolean;
  error: string | null;

  load: () => Promise<void>;
  reset: () => void;
  setGoals: (goals: Macros) => Promise<void>;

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

const todo = (name: string) => async (): Promise<never> => {
  throw new Error(`food store: ${name} not implemented yet`);
};

export const useFood = create<FoodState>(() => ({
  goals: { kcal: 1900, protein_g: 120, carbs_g: 200, fat_g: 65 },
  meals: [],
  saved: [],
  loaded: false,
  error: null,
  load: todo('load'),
  reset: () => {},
  setGoals: todo('setGoals'),
  createDraft: todo('createDraft'),
  uploadPhoto: todo('uploadPhoto'),
  analyze: todo('analyze'),
  confirmMeal: todo('confirmMeal'),
  updateMeal: todo('updateMeal'),
  deleteMeal: todo('deleteMeal'),
  discardDraft: todo('discardDraft'),
  saveFavourite: todo('saveFavourite'),
  removeFavourite: todo('removeFavourite'),
  relog: todo('relog'),
  lookupBarcode: todo('lookupBarcode'),
  photoUrl: todo('photoUrl'),
}));
