import { assert, assertEquals } from '@std/assert';

import textPorridge from './fixtures/text_porridge.json' with { type: 'json' };
import { analyzeMeal, buildUserContent, type AnalyzeInput } from './analyze.ts';
import { analyzeResponseSchema } from './schema.ts';

const good = analyzeResponseSchema.parse(textPorridge);

// deno-lint-ignore no-explicit-any
function fakeClient(responses: Record<string, unknown>[], calls: any[] = []) {
  let i = 0;
  return {
    beta: {
      messages: {
        create: (params: unknown) => {
          calls.push(params);
          return Promise.resolve(responses[Math.min(i++, responses.length - 1)]);
        },
      },
    },
    // deno-lint-ignore no-explicit-any
  } as any;
}

const textReply = (body: unknown) => ({
  stop_reason: 'end_turn',
  content: [{ type: 'text', text: JSON.stringify(body) }],
});

const textInput: AnalyzeInput = { photos: [], text: '50g porridge with milk and a banana', hint: null };

Deno.test('returns the validated response', async () => {
  const result = await analyzeMeal(fakeClient([textReply(good)]), 'm', textInput);
  assertEquals(result, { ok: true, response: good });
});

Deno.test('sends photos first, then the words, with the configured model', async () => {
  // deno-lint-ignore no-explicit-any
  const calls: any[] = [];
  const input: AnalyzeInput = {
    photos: [
      { media_type: 'image/jpeg', data: 'AAAA' },
      { media_type: 'image/png', data: 'BBBB' },
    ],
    text: 'the small plate',
    hint: null,
  };
  await analyzeMeal(fakeClient([textReply(good)], calls), 'model-from-env', input);
  assertEquals(calls.length, 1);
  assertEquals(calls[0].model, 'model-from-env');
  assertEquals(calls[0].tools, undefined);
  assertEquals(calls[0].output_config.format.type, 'json_schema');
  const content = calls[0].messages[0].content;
  assertEquals(content.length, 3);
  assertEquals(content[0].type, 'image');
  assertEquals(content[0].source.media_type, 'image/jpeg');
  assertEquals(content[1].source.data, 'BBBB');
  assertEquals(content[2].type, 'text');
  assert(content[2].text.includes('2 photos'));
  assert(content[2].text.includes('Notes: the small plate'));
  assert(!content[2].text.includes('Correction'));
});

Deno.test('passes the hint as a correction', () => {
  const content = buildUserContent({ photos: [], text: 'chicken curry', hint: "that's tofu not chicken" });
  assertEquals(content.length, 1);
  assert(content[0].type === 'text' && content[0].text.includes("Correction from the person: that's tofu not chicken"));
});

Deno.test('retries once when the answer does not fit the schema', async () => {
  // deno-lint-ignore no-explicit-any
  const calls: any[] = [];
  const bad = textReply({ ...good, items: [{ ...good.items[0], confidence: 'certain' }] });
  const result = await analyzeMeal(fakeClient([bad, textReply(good)], calls), 'm', textInput);
  assertEquals(calls.length, 2);
  assertEquals(result, { ok: true, response: good });
});

Deno.test('gives up after the second bad answer', async () => {
  // deno-lint-ignore no-explicit-any
  const calls: any[] = [];
  const broken = { stop_reason: 'end_turn', content: [{ type: 'text', text: 'not json' }] };
  const result = await analyzeMeal(fakeClient([broken, broken], calls), 'm', textInput);
  assertEquals(calls.length, 2);
  assertEquals(result, { ok: false, reason: 'unreadable' });
});

Deno.test('reports refusals without retrying', async () => {
  // deno-lint-ignore no-explicit-any
  const calls: any[] = [];
  const refused = { stop_reason: 'refusal', content: [] };
  const result = await analyzeMeal(fakeClient([refused], calls), 'm', textInput);
  assertEquals(calls.length, 1);
  assertEquals(result, { ok: false, reason: 'refused' });
});
