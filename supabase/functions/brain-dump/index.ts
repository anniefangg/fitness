// POST { text } with the user's Supabase JWT → { summary, goals, seeds, mode }.
// Secrets: ANTHROPIC_API_KEY, ANTHROPIC_MODEL (function secrets only, never the app).
// Without ANTHROPIC_API_KEY the function runs in free "simple" mode (rules.ts), no AI.
// Logs never include the dump text or the proposals.
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@supabase/supabase-js';

import { extractProposals, MAX_DUMP_CHARS } from './proposals.ts';
import { parseWithRules } from './rules.ts';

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

const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
const anthropic = apiKey ? new Anthropic({ apiKey }) : null;
const model = Deno.env.get('ANTHROPIC_MODEL');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });
  if (anthropic && !model) return json(500, { error: 'not_configured' });

  const authorization = req.headers.get('Authorization');
  if (!authorization) return json(401, { error: 'unauthorized' });
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authorization } },
  });
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return json(401, { error: 'unauthorized' });

  let text: unknown;
  try {
    ({ text } = await req.json());
  } catch {
    return json(400, { error: 'invalid_json' });
  }
  if (typeof text !== 'string' || !text.trim()) return json(400, { error: 'empty' });
  if (text.length > MAX_DUMP_CHARS) return json(413, { error: 'too_long', max: MAX_DUMP_CHARS });

  if (!anthropic || !model) return json(200, { ...parseWithRules(text.trim()), mode: 'simple' });

  try {
    const result = await extractProposals(anthropic, model, text.trim());
    if (!result.ok) return json(422, { error: result.reason });
    return json(200, { ...result.proposal, mode: 'ai' });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return json(429, { error: 'busy' });
    const status = err instanceof Anthropic.APIError ? err.status : undefined;
    console.error('brain-dump: model call failed', status ?? (err as Error).name);
    return json(502, { error: 'upstream' });
  }
});
