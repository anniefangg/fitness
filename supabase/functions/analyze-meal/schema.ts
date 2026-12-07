// The shape Claude must answer in, and the shape the app receives. Mirrors
// AnalyzeResponse / AiItem in src/features/food/domain/types.ts exactly.
// The SDK strips the numeric bounds from the schema it sends to the API and we
// re-check them here, so a negative gram count is rejected before it reaches the app.
import { z } from 'zod';

export const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
export const CONFIDENCE = ['low', 'medium', 'high'] as const;

export const aiItemSchema = z.object({
  name: z.string().min(1),
  portion_desc: z.string(),
  grams: z.number().nonnegative(),
  kcal: z.number().nonnegative(),
  protein_g: z.number().nonnegative(),
  carbs_g: z.number().nonnegative(),
  fat_g: z.number().nonnegative(),
  confidence: z.enum(CONFIDENCE),
});

export const analyzeResponseSchema = z.object({
  items: z.array(aiItemSchema).min(1).max(20),
  meal_type_guess: z.enum(MEAL_TYPES),
  clarifying_question: z.string().nullable(),
});

export type AiItem = z.infer<typeof aiItemSchema>;
export type AnalyzeResponse = z.infer<typeof analyzeResponseSchema>;
