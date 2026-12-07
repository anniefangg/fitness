import type Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';

export const AREA_KEYS = ['body', 'money', 'people', 'travel', 'work', 'projects'] as const;
export const GOAL_TYPES = ['habit', 'target', 'milestone', 'project'] as const;
export const MAX_DUMP_CHARS = 4000;

// The schema Claude must answer in. Kept to features structured outputs supports
// (no numeric bounds); `normalize` applies the stricter rules afterwards.
const ProposedGoal = z.object({
  area: z.enum(AREA_KEYS),
  title: z.string(),
  type: z.enum(GOAL_TYPES),
  metric: z.string().nullable(),
  target_value: z.number().nullable(),
  unit: z.string().nullable(),
  cadence: z.object({ count: z.number(), period: z.literal('week') }).nullable(),
});

const ProposedSeed = z.object({
  area: z.enum(AREA_KEYS).nullable(),
  title: z.string(),
});

export const ProposalSchema = z.object({
  summary: z.string(),
  goals: z.array(ProposedGoal),
  seeds: z.array(ProposedSeed),
});

export type Proposal = z.infer<typeof ProposalSchema>;

export const SYSTEM_PROMPT = `You turn a person's brain dump into proposed goals for a goal-tracking garden. The person reviews every proposal before anything is saved, so propose and never assume.

Life areas (beds): body (fitness, sleep, food, health), money (saving, debt, spending), people (friends, family, plans with others), travel (trips), work (career, job), projects (side projects, hobbies, making things).

Goal types:
- habit: something repeated on a weekly rhythm. Set cadence {count, period: "week"}, e.g. "spin 3 times a week" is count 3.
- target: a number to reach, such as money saved or debt paid off. Set target_value and unit. Use ISO currency codes for money (GBP for £, USD for $, EUR for €).
- milestone: a one-off thing that is either done or not, such as booking a trip.
- project: an ongoing body of work without a fixed number, such as a side hustle.

Rules:
- One goal per distinct intention. Keep titles short (under 60 characters), in the person's own words where possible.
- Only use numbers the person actually gave. Never invent targets, amounts or cadences; leave them null.
- When a goal combines a place and money, such as "save £500 for Lisbon", it is a money target in the travel bed if the trip is the point, otherwise money.
- Anything vague or not yet a commitment ("maybe", "someday", "I've been thinking about") is a seed, not a goal.
- metric is a few words naming what is counted, such as "spin classes" or "saved".
- summary is one plain sentence describing the dump, without repeating sensitive amounts.`;

type ParseClient = Pick<Anthropic, 'beta'>;

export type ExtractResult =
  { ok: true; proposal: Proposal } | { ok: false; reason: 'refused' | 'unparseable' };

/** Ask Claude for proposals. Only the dump text is sent: no history, no ids. */
export async function extractProposals(
  client: ParseClient,
  model: string,
  text: string,
): Promise<ExtractResult> {
  const response = await client.beta.messages.parse({
    model,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low', format: betaZodOutputFormat(ProposalSchema) },
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: text }],
  });

  if (response.stop_reason === 'refusal') return { ok: false, reason: 'refused' };
  if (!response.parsed_output) return { ok: false, reason: 'unparseable' };
  return { ok: true, proposal: normalize(response.parsed_output) };
}

const clean = (s: string | null, max: number) => {
  const t = s?.trim();
  return t ? t.slice(0, max) : null;
};

/** Apply the rules the schema can't express, and drop anything unusable. */
export function normalize(p: Proposal): Proposal {
  const goals = p.goals
    .map((g) => {
      const title = clean(g.title, 200);
      if (!title) return null;
      const count = g.cadence ? Math.round(g.cadence.count) : 0;
      const target = g.target_value !== null && g.target_value > 0 ? g.target_value : null;
      return {
        ...g,
        title,
        metric: clean(g.metric, 200),
        unit: clean(g.unit, 40),
        target_value: g.type === 'target' ? target : null,
        cadence:
          g.type === 'habit' && count >= 1
            ? { count: Math.min(count, 14), period: 'week' as const }
            : null,
      };
    })
    .filter((g): g is NonNullable<typeof g> => g !== null);

  const seeds = p.seeds
    .map((s) => ({ ...s, title: clean(s.title, 200) }))
    .filter((s): s is { area: (typeof s)['area']; title: string } => s.title !== null);

  return {
    summary: clean(p.summary, 300) ?? '',
    goals: goals.slice(0, 10),
    seeds: seeds.slice(0, 10),
  };
}
