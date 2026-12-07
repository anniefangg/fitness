import { assert, assertEquals } from '@std/assert';

import badConfidence from './fixtures/bad_confidence.json' with { type: 'json' };
import badMissingField from './fixtures/bad_missing_field.json' with { type: 'json' };
import badNegativeGrams from './fixtures/bad_negative_grams.json' with { type: 'json' };
import photoCurry from './fixtures/photo_curry.json' with { type: 'json' };
import photoLatteQuestion from './fixtures/photo_latte_question.json' with { type: 'json' };
import textPorridge from './fixtures/text_porridge.json' with { type: 'json' };
import { analyzeResponseSchema } from './schema.ts';

// Recorded model answers, parsed as untyped JSON the way the function receives them.
const fixtures: Record<string, unknown> = {
  photo_curry: photoCurry,
  text_porridge: textPorridge,
  photo_latte_question: photoLatteQuestion,
  bad_missing_field: badMissingField,
  bad_confidence: badConfidence,
  bad_negative_grams: badNegativeGrams,
};
// deno-lint-ignore no-explicit-any
const fixture = (name: string): any => fixtures[name];

Deno.test('parses a photo meal with four items including hidden oil', () => {
  const out = analyzeResponseSchema.parse(fixture('photo_curry'));
  assertEquals(out.items.length, 4);
  assertEquals(out.meal_type_guess, 'dinner');
  assertEquals(out.clarifying_question, null);
  const oil = out.items[3];
  assert(oil.name.toLowerCase().includes('oil'));
  assertEquals(oil.confidence, 'low');
});

Deno.test('parses a text meal', () => {
  const out = analyzeResponseSchema.parse(fixture('text_porridge'));
  assertEquals(out.items.length, 3);
  assertEquals(out.meal_type_guess, 'breakfast');
  assertEquals(out.items[1].fat_g, 4.5);
});

Deno.test('parses a meal with a clarifying question', () => {
  const out = analyzeResponseSchema.parse(fixture('photo_latte_question'));
  assertEquals(out.items.length, 2);
  assertEquals(typeof out.clarifying_question, 'string');
  assert(out.clarifying_question!.endsWith('?'));
});

Deno.test('rejects an item with a missing field', () => {
  assertEquals(analyzeResponseSchema.safeParse(fixture('bad_missing_field')).success, false);
});

Deno.test('rejects a confidence outside low/medium/high', () => {
  assertEquals(analyzeResponseSchema.safeParse(fixture('bad_confidence')).success, false);
});

Deno.test('rejects negative grams', () => {
  assertEquals(analyzeResponseSchema.safeParse(fixture('bad_negative_grams')).success, false);
});

Deno.test('rejects an empty item list and extra keys', () => {
  const good = fixture('text_porridge');
  assertEquals(analyzeResponseSchema.safeParse({ ...good, items: [] }).success, false);
  assertEquals(analyzeResponseSchema.safeParse({ ...good, meal_type_guess: 'brunch' }).success, false);
});
