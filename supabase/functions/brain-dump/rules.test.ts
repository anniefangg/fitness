import { assertEquals } from '@std/assert';

import { amountFrom, cadenceFrom, clauses, parseWithRules, titleFrom } from './rules.ts';

Deno.test('the Phase 1 acceptance dump gives a spin habit and a Lisbon target', () => {
  const p = parseWithRules('I want to spin 3 times a week and save £500 for Lisbon');
  assertEquals(p.goals, [
    {
      area: 'body',
      title: 'Spin 3 times a week',
      type: 'habit',
      metric: null,
      target_value: null,
      unit: null,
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
  ]);
  assertEquals(p.seeds, []);
});

Deno.test('splits on sentences, commas and "and"', () => {
  assertEquals(clauses('Run twice a week. Call mum weekly, and book flights to Rome'), [
    'Run twice a week',
    'Call mum weekly',
    'book flights to Rome',
  ]);
});

Deno.test('reads cadences', () => {
  assertEquals(cadenceFrom('spin 3x a week'), 3);
  assertEquals(cadenceFrom('yoga twice per week'), 2);
  assertEquals(cadenceFrom('meditate every day'), 7);
  assertEquals(cadenceFrom('call mum weekly'), 1);
  assertEquals(cadenceFrom('save money'), null);
});

Deno.test('reads amounts and currencies', () => {
  assertEquals(amountFrom('save £2k'), { value: 2000, unit: 'GBP' });
  assertEquals(amountFrom('pay off $1,250.50'), { value: 1250.5, unit: 'USD' });
  assertEquals(amountFrom('put aside 300 euros'), { value: 300, unit: 'EUR' });
  assertEquals(amountFrom('run 5k'), null);
});

Deno.test('strips "I want to" style openings from titles', () => {
  assertEquals(titleFrom("I'd like to read more"), 'Read more');
  assertEquals(titleFrom('i need to pay off my credit card'), 'Pay off my credit card');
});

Deno.test('recognises debt, milestones and projects', () => {
  const p = parseWithRules(
    'Pay off £1200 on my credit card. Book a trip to Japan. Start a side hustle selling prints',
  );
  assertEquals(
    p.goals.map((g) => [g.type, g.area, g.title]),
    [
      ['target', 'money', 'Pay off £1200 on my credit card'],
      ['milestone', 'travel', 'Book a trip to Japan'],
      ['project', 'projects', 'Start a side hustle selling prints'],
    ],
  );
  assertEquals(p.goals[0].metric, 'paid off');
});

Deno.test('vague or unrecognised ideas become seeds for the user to decide', () => {
  const p = parseWithRules('Maybe learn Portuguese someday. I keep thinking about pottery');
  assertEquals(p.goals, []);
  assertEquals(
    p.seeds.map((s) => s.title),
    ['Learn Portuguese', 'I keep thinking about pottery'],
  );
});

Deno.test('summary says it was simple mode', () => {
  assertEquals(
    parseWithRules('spin 3 times a week').summary,
    'Simple mode found 1 goal and 0 ideas.',
  );
});
