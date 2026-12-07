/**
 * "Simple mode": a free, offline, rule-based parser used when no Anthropic key
 * is configured. It understands plainly worded goals ("spin 3 times a week",
 * "save £500 for Lisbon", "book flights") and turns anything it can't read
 * into a seed, so the user still decides. It returns the same shape as Claude.
 */
import { normalize, type Proposal } from './proposals.ts';

type Area = Proposal['goals'][number]['area'];
type Goal = Proposal['goals'][number];

const NUMBER_WORDS: Record<string, number> = {
  once: 1,
  one: 1,
  twice: 2,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
};

const AREA_WORDS: [Area, RegExp][] = [
  ['travel', /\b(trip|holiday|travel|flights?|hotel|visit (?:to )?[A-Z]|abroad|passport)\b/i],
  [
    'money',
    /\b(debt|credit card|loan|overdraft|budget|invest|pension|savings?|pay off|emergency fund)\b/i,
  ],
  [
    'body',
    /\b(spin|gym|run|running|jog|yoga|pilates|sleep|walk|swim|steps|calories|workout|exercise|fitness|lift|weights|cycl\w*|meditat\w*|water|eat|protein)\b/i,
  ],
  [
    'people',
    /\b(friends?|family|mum|dad|mom|sister|brother|partner|date|catch up|call|dinner with|birthday)\b/i,
  ],
  ['work', /\b(job|career|promotion|interview|cv|resume|salary|raise|manager|boss|work)\b/i],
  [
    'projects',
    /\b(app|side (?:hustle|project)|hustle|project|blog|write|writing|paint|learn|course|guitar|piano|launch|build)\b/i,
  ],
];

const SEED_WORDS =
  /\b(maybe|someday|some day|one day|thinking about|might|would be nice|eventually|idea)\b/i;
const HEDGE_EDGES =
  /^(?:maybe|perhaps|someday|some day|one day|eventually)\s+|\s+(?:someday|some day|one day|eventually|maybe)$/gi;
const MILESTONE_WORDS =
  /^(book|buy|finish|get|apply|sign up|plan|move|pass|renew|sort out|order)\b/i;
const PROJECT_WORDS =
  /\b(side (?:hustle|project)|hustle|start (?:a|my)|launch|build|work on|grow my)\b/i;

const CURRENCY: Record<string, string> = { '£': 'GBP', $: 'USD', '€': 'EUR' };

/** Split a dump into clauses: sentences, then "and" / "also" / commas. */
export function clauses(text: string): string[] {
  return text
    .split(/[.!?;\n]+|,\s*(?:and\s+)?|\s+(?:and|also|plus|then)\s+(?=i\b|to\b|[a-z]+\s)/i)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 2);
}

/** "I want to spin 3 times a week" → "Spin 3 times a week". */
export function titleFrom(clause: string): string {
  const t = clause
    .replace(
      /^(?:and\s+|also\s+|so\s+)?(?:i\s+(?:really\s+)?(?:want|need|would like|'d like|wanna|plan|hope|am going|'m going|will|should|must)(?:\s+to)?\s+|i'?d like to\s+|want to\s+|to\s+)/i,
      '',
    )
    .replace(/\s+/g, ' ')
    .trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export function cadenceFrom(clause: string): number | null {
  if (/\b(every ?day|daily)\b/i.test(clause)) return 7;
  const m = clause.match(
    /\b(\d+|once|one|twice|two|three|four|five|six|seven)\s*(?:x|times?)?\s*(?:a|per|each|every)\s+week\b/i,
  );
  if (m) return NUMBER_WORDS[m[1].toLowerCase()] ?? Number(m[1]);
  if (/\b(weekly|every week|once a week)\b/i.test(clause)) return 1;
  return null;
}

export function amountFrom(clause: string): { value: number; unit: string } | null {
  const symbol = clause.match(/([£$€])\s?(\d[\d,]*(?:\.\d+)?)\s?(k)?\b/i);
  if (symbol) {
    const value = Number(symbol[2].replace(/,/g, '')) * (symbol[3] ? 1000 : 1);
    return { value, unit: CURRENCY[symbol[1]] };
  }
  const word = clause.match(
    /\b(\d[\d,]*(?:\.\d+)?)\s?(k)?\s?(pounds|quid|gbp|dollars|usd|euros?|eur)\b/i,
  );
  if (word) {
    const value = Number(word[1].replace(/,/g, '')) * (word[2] ? 1000 : 1);
    const unit = /pound|quid|gbp/i.test(word[3])
      ? 'GBP'
      : /dollar|usd/i.test(word[3])
        ? 'USD'
        : 'EUR';
    return { value, unit };
  }
  return null;
}

function areaFrom(clause: string, fallback: Area): Area {
  // "save £500 for Lisbon": money for a named place is a trip.
  if (/\bfor (?:a |my |the )?(?:trip to )?[A-Z][a-z]+/.test(clause) && amountFrom(clause))
    return 'travel';
  return AREA_WORDS.find(([, re]) => re.test(clause))?.[0] ?? fallback;
}

function goalFrom(clause: string): Goal | null {
  const title = titleFrom(clause);
  const perWeek = cadenceFrom(clause);
  if (perWeek) {
    return {
      area: areaFrom(clause, 'body'),
      title,
      type: 'habit',
      metric: null,
      target_value: null,
      unit: null,
      cadence: { count: perWeek, period: 'week' },
    };
  }
  const amount = amountFrom(clause);
  if (amount && /\b(save|saving|pay off|pay back|clear|put aside|raise|earn)\b/i.test(clause)) {
    return {
      area: areaFrom(clause, 'money'),
      title,
      type: 'target',
      metric: /\b(pay off|pay back|clear)\b/i.test(clause) ? 'paid off' : 'saved',
      target_value: amount.value,
      unit: amount.unit,
      cadence: null,
    };
  }
  if (PROJECT_WORDS.test(clause)) {
    return {
      area: areaFrom(clause, 'projects'),
      title,
      type: 'project',
      metric: null,
      target_value: null,
      unit: null,
      cadence: null,
    };
  }
  if (MILESTONE_WORDS.test(title)) {
    return {
      area: areaFrom(clause, 'projects'),
      title,
      type: 'milestone',
      metric: null,
      target_value: null,
      unit: null,
      cadence: null,
    };
  }
  return null;
}

/** Parse a dump without AI. Anything unrecognised becomes a seed. */
export function parseWithRules(text: string): Proposal {
  const goals: Goal[] = [];
  const seeds: Proposal['seeds'] = [];
  for (const clause of clauses(text)) {
    const goal = SEED_WORDS.test(clause) ? null : goalFrom(clause);
    if (goal) goals.push(goal);
    else {
      const area = AREA_WORDS.find(([, re]) => re.test(clause))?.[0] ?? null;
      seeds.push({ area, title: titleFrom(clause.replace(HEDGE_EDGES, '').trim() || clause) });
    }
  }
  const summary = `Simple mode found ${goals.length} goal${goals.length === 1 ? '' : 's'} and ${seeds.length} idea${seeds.length === 1 ? '' : 's'}.`;
  return normalize({ summary, goals, seeds });
}
