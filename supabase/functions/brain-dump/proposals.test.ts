import { assertEquals } from '@std/assert';

import { extractProposals, normalize, type Proposal } from './proposals.ts';

const lisbon: Proposal = {
  summary: 'Wants a spin habit and to save for a Lisbon trip.',
  goals: [
    {
      area: 'body',
      title: 'Spin 3 times a week',
      type: 'habit',
      metric: 'spin classes',
      target_value: null,
      unit: 'classes',
      cadence: { count: 3, period: 'week' },
    },
    {
      area: 'travel',
      title: 'Save £500 for Lisbon',
      type: 'target',
      metric: 'saved',
      target_value: 500,
      unit: 'GBP',
      cadence: null,
    },
  ],
  seeds: [],
};

// deno-lint-ignore no-explicit-any
function fakeClient(response: Record<string, unknown>, calls: any[] = []) {
  return {
    beta: {
      messages: {
        parse: (params: unknown) => {
          calls.push(params);
          return Promise.resolve(response);
        },
      },
    },
    // deno-lint-ignore no-explicit-any
  } as any;
}

Deno.test('returns normalised proposals', async () => {
  const client = fakeClient({ stop_reason: 'end_turn', parsed_output: lisbon });
  const result = await extractProposals(client, 'test-model', 'spin 3x and save £500 for Lisbon');
  assertEquals(result, { ok: true, proposal: lisbon });
});

Deno.test('sends only the dump text, with the configured model', async () => {
  // deno-lint-ignore no-explicit-any
  const calls: any[] = [];
  const client = fakeClient({ stop_reason: 'end_turn', parsed_output: lisbon }, calls);
  await extractProposals(client, 'model-from-env', 'my dump');
  assertEquals(calls.length, 1);
  assertEquals(calls[0].model, 'model-from-env');
  assertEquals(calls[0].messages, [{ role: 'user', content: 'my dump' }]);
  assertEquals(calls[0].metadata, undefined);
  assertEquals(calls[0].tools, undefined);
});

Deno.test('reports refusals and unparseable output', async () => {
  const refused = fakeClient({ stop_reason: 'refusal', parsed_output: null });
  assertEquals(await extractProposals(refused, 'm', 'x'), { ok: false, reason: 'refused' });
  const broken = fakeClient({ stop_reason: 'max_tokens', parsed_output: null });
  assertEquals(await extractProposals(broken, 'm', 'x'), { ok: false, reason: 'unparseable' });
});

Deno.test('normalize drops empty titles and trims text', () => {
  const out = normalize({
    summary: '  hi  ',
    goals: [
      { ...lisbon.goals[0], title: '   ' },
      { ...lisbon.goals[1], title: '  Save  ' },
    ],
    seeds: [
      { area: null, title: '' },
      { area: 'projects', title: ' Pottery ' },
    ],
  });
  assertEquals(out.summary, 'hi');
  assertEquals(
    out.goals.map((g) => g.title),
    ['Save'],
  );
  assertEquals(out.seeds, [{ area: 'projects', title: 'Pottery' }]);
});

Deno.test('normalize keeps cadence only on habits and targets only on targets', () => {
  const out = normalize({
    summary: '',
    goals: [
      { ...lisbon.goals[0], target_value: 10, cadence: { count: 2.6, period: 'week' } },
      { ...lisbon.goals[1], cadence: { count: 3, period: 'week' }, target_value: -5 },
      { ...lisbon.goals[0], type: 'milestone', cadence: { count: 1, period: 'week' } },
      { ...lisbon.goals[0], cadence: { count: 40, period: 'week' } },
      { ...lisbon.goals[0], cadence: { count: 0, period: 'week' } },
    ],
    seeds: [],
  });
  assertEquals(out.goals[0].cadence, { count: 3, period: 'week' });
  assertEquals(out.goals[0].target_value, null);
  assertEquals(out.goals[1].cadence, null);
  assertEquals(out.goals[1].target_value, null);
  assertEquals(out.goals[2].cadence, null);
  assertEquals(out.goals[3].cadence, { count: 14, period: 'week' });
  assertEquals(out.goals[4].cadence, null);
});

Deno.test('normalize caps the number of proposals', () => {
  const many = Array.from({ length: 15 }, (_, i) => ({ ...lisbon.goals[1], title: `g${i}` }));
  assertEquals(normalize({ summary: '', goals: many, seeds: [] }).goals.length, 10);
});
