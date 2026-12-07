// The model call: builds the user message from photos, text and hint, asks Claude for
// structured output and validates it. Nothing here logs user content.
import type Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { SYSTEM_PROMPT } from './prompt.ts';
import { analyzeResponseSchema, type AnalyzeResponse } from './schema.ts';

export const MAX_PHOTOS = 4;
export const MAX_TEXT_CHARS = 2000;
export const MAX_HINT_CHARS = 500;

export type PhotoMediaType = 'image/jpeg' | 'image/png' | 'image/webp';

export type Photo = { media_type: PhotoMediaType; data: string }; // base64

export type AnalyzeInput = {
  photos: Photo[];
  text: string | null;
  hint: string | null;
};

type ParseClient = Pick<Anthropic, 'beta'>;

export type AnalyzeResult =
  | { ok: true; response: AnalyzeResponse }
  | { ok: false; reason: 'refused' | 'unreadable' };

const outputFormat = betaZodOutputFormat(analyzeResponseSchema);

/** The user turn: photos first, then the words. Only this request's content is sent. */
export function buildUserContent(input: AnalyzeInput): Anthropic.Beta.BetaContentBlockParam[] {
  const content: Anthropic.Beta.BetaContentBlockParam[] = input.photos.map((photo) => ({
    type: 'image',
    source: { type: 'base64', media_type: photo.media_type, data: photo.data },
  }));

  const lines: string[] = [];
  if (input.photos.length > 0) {
    lines.push(
      input.photos.length === 1
        ? 'Estimate the items in this meal photo.'
        : `These ${input.photos.length} photos show the same meal. Estimate the items once.`,
    );
  }
  if (input.text) lines.push(input.photos.length > 0 ? `Notes: ${input.text}` : `Meal: ${input.text}`);
  if (input.hint) lines.push(`Correction from the person: ${input.hint}`);
  if (lines.length === 0) lines.push('Estimate the items in this meal.');

  content.push({ type: 'text', text: lines.join('\n\n') });
  return content;
}

/** Ask Claude once. A schema miss is reported, not thrown, so the caller can retry. */
async function askOnce(client: ParseClient, model: string, input: AnalyzeInput): Promise<AnalyzeResult> {
  const response = await client.beta.messages.create({
    model,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: outputFormat },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserContent(input) }],
  });

  if (response.stop_reason === 'refusal') return { ok: false, reason: 'refused' };

  const text = response.content.find(
    (block: Anthropic.Beta.BetaContentBlock): block is Anthropic.Beta.BetaTextBlock => block.type === 'text',
  );
  if (!text) return { ok: false, reason: 'unreadable' };

  let raw: unknown;
  try {
    raw = JSON.parse(text.text);
  } catch {
    return { ok: false, reason: 'unreadable' };
  }
  const parsed = analyzeResponseSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, reason: 'unreadable' };
  return { ok: true, response: parsed.data };
}

/** Analyse a meal, retrying once when the answer does not fit the schema. */
export async function analyzeMeal(
  client: ParseClient,
  model: string,
  input: AnalyzeInput,
): Promise<AnalyzeResult> {
  const first = await askOnce(client, model, input);
  if (first.ok || first.reason === 'refused') return first;
  return askOnce(client, model, input);
}
