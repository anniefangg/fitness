import { weekIndex } from './dates';
import type { GrowthCheckin, GrowthGoal } from './types';

const sum = (cs: GrowthCheckin[]) => cs.reduce((n, c) => n + c.value, 0);

/** Human-readable progress line for a goal, e.g. "2 of 3 this week" or "£200 / £500". */
export function progressLabel(
  goal: GrowthGoal & { unit: string | null },
  checkins: GrowthCheckin[],
  today: string,
): string {
  const past = checkins.filter((c) => c.date <= today);
  switch (goal.type) {
    case 'habit': {
      const week = weekIndex(today);
      const done = sum(past.filter((c) => weekIndex(c.date) === week));
      return `${done} of ${goal.cadence?.count ?? 1} this week`;
    }
    case 'target': {
      const fmt = (n: number) => formatAmount(n, goal.unit);
      const current = sum(past);
      return goal.target_value ? `${fmt(current)} / ${fmt(goal.target_value)}` : fmt(current);
    }
    case 'milestone':
      return past.some((c) => c.value > 0) ? 'done' : 'not yet';
    case 'project': {
      const n = past.filter((c) => c.value > 0).length;
      return `${n} session${n === 1 ? '' : 's'}`;
    }
  }
}

const CURRENCY: Record<string, string> = {
  GBP: '£',
  '£': '£',
  USD: '$',
  $: '$',
  EUR: '€',
  '€': '€',
};

export function formatAmount(n: number, unit: string | null) {
  const rounded = Number.isInteger(n) ? String(n) : n.toFixed(2);
  const symbol = unit ? CURRENCY[unit] : undefined;
  if (symbol) return `${symbol}${rounded}`;
  return unit ? `${rounded} ${unit}` : rounded;
}
