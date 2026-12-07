// POST { meal_id, photo_paths?, text?, hint? } with the user's Supabase JWT
//   → { items, meal_type_guess, clarifying_question }.
// Secrets: ANTHROPIC_API_KEY, FOOD_MODEL (default claude-sonnet-5-5), SUPABASE_SERVICE_ROLE_KEY
// (function secrets only, never the app). Photos are read from the private meal-photos
// bucket with the service role, after checking each path sits in the caller's own folder.
// Nothing is written here: the app saves the confirmed items (and ai_original) itself.
// Logs never include photo bytes, the text or the model's answer.
import Anthropic, { APIError, RateLimitError } from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';
import { encodeBase64 } from '@std/encoding/base64';
import { z } from 'zod';

import {
  analyzeMeal,
  MAX_HINT_CHARS,
  MAX_PHOTOS,
  MAX_TEXT_CHARS,
  type Photo,
  type PhotoMediaType,
} from './analyze.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });

const BUCKET = 'meal-photos';
const DEFAULT_MODEL = 'claude-sonnet-5-5';
const MEDIA_TYPES: readonly PhotoMediaType[] = ['image/jpeg', 'image/png', 'image/webp'];

const requestSchema = z
  .object({
    meal_id: z.uuid(),
    photo_paths: z.array(z.string().min(1).max(500)).max(MAX_PHOTOS).optional(),
    text: z.string().max(MAX_TEXT_CHARS).optional(),
    hint: z.string().max(MAX_HINT_CHARS).optional(),
  })
  .strict();

const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
const anthropic = apiKey ? new Anthropic({ apiKey }) : null;
const model = Deno.env.get('FOOD_MODEL') ?? DEFAULT_MODEL;
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

/** The image type Claude is told: the stored content type, else the file extension. */
function mediaTypeFor(path: string, blobType: string): PhotoMediaType | null {
  const declared = MEDIA_TYPES.find((t) => t === blobType);
  if (declared) return declared;
  const ext = path.toLowerCase().split('.').pop();
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  return null;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (!anthropic || !serviceRoleKey) return json(500, { error: 'not_configured' });

  const authorization = req.headers.get('Authorization');
  if (!authorization) return json(401, { error: 'unauthorized' });
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabase = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authorization } },
  });
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return json(401, { error: 'unauthorized' });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'invalid_json' });
  }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return json(400, { error: 'invalid_request' });
  const { meal_id, photo_paths = [] } = parsed.data;
  const text = parsed.data.text?.trim() || null;
  const hint = parsed.data.hint?.trim() || null;
  if (photo_paths.length === 0 && !text) return json(400, { error: 'empty' });

  // Every photo must sit in the caller's own folder; the bucket is read with the service role.
  const prefix = `${user.id}/`;
  if (photo_paths.some((p) => !p.startsWith(prefix) || p.includes('..'))) {
    return json(403, { error: 'forbidden_path' });
  }

  // The meal must exist and be the caller's (RLS makes anyone else's read as missing).
  const { data: meal, error: mealError } = await supabase
    .from('meals')
    .select('id')
    .eq('id', meal_id)
    .maybeSingle();
  if (mealError) return json(500, { error: 'database' });
  if (!meal) return json(404, { error: 'meal_not_found' });

  // Fetch the photos (in parallel) before touching the daily cap, so a missing or
  // unreadable photo costs the user nothing.
  const admin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
  const downloads = await Promise.all(
    photo_paths.map(async (path): Promise<Photo | 'photo_not_found' | 'unsupported_photo_type'> => {
      const { data: blob, error } = await admin.storage.from(BUCKET).download(path);
      if (error || !blob) return 'photo_not_found';
      const media_type = mediaTypeFor(path, blob.type);
      if (!media_type) return 'unsupported_photo_type';
      return { media_type, data: encodeBase64(await blob.arrayBuffer()) };
    }),
  );
  if (downloads.includes('photo_not_found')) return json(404, { error: 'photo_not_found' });
  if (downloads.includes('unsupported_photo_type')) {
    return json(415, { error: 'unsupported_photo_type' });
  }
  const photos = downloads.filter((d): d is Photo => typeof d !== 'string');

  // Daily cap, counted per user in their local day. Only now: everything the call
  // needs is in hand, so a counted call is one that actually reaches the model.
  const { data: allowed, error: capError } = await supabase.rpc('food_ai_call_allowed');
  if (capError) return json(500, { error: 'database' });
  if (allowed !== true) return json(429, { error: 'daily_cap' });

  try {
    const result = await analyzeMeal(anthropic, model, { photos, text, hint });
    if (!result.ok) return json(422, { error: result.reason });
    return json(200, result.response);
  } catch (err) {
    if (err instanceof RateLimitError) return json(429, { error: 'busy' });
    const status = err instanceof APIError ? err.status : undefined;
    console.error('analyze-meal: model call failed', status ?? (err as Error).name);
    return json(502, { error: 'upstream' });
  }
});
