/**
 * Hands an analysis from the camera screen to the results screen without
 * putting it in the URL or the store. Lives for the session only.
 */
import type { DraftItem, MealType } from '@/features/food/domain/types';

export type CachedAnalysis = {
  items: DraftItem[];
  meal_type_guess: MealType;
  clarifying_question: string | null;
  /** Local (prepared) photo URIs for display. */
  photo_uris: string[];
  /** Storage paths, so a clarifying answer can re-run the analysis. */
  photo_paths: string[];
  /** Where the photos came from; the camera may add more, a library pick already chose. */
  photo_source?: 'camera' | 'library';
};

const cache = new Map<string, CachedAnalysis>();

export const putAnalysis = (mealId: string, analysis: CachedAnalysis) => {
  cache.set(mealId, analysis);
};
export const getAnalysis = (mealId: string) => cache.get(mealId) ?? null;
export const clearAnalysis = (mealId: string) => {
  cache.delete(mealId);
};
