import { Chips } from '@/components';

export const PORTIONS = ['0.5', '0.75', '1', '1.5', '2'] as const;
type Portion = (typeof PORTIONS)[number];

const LABELS: Record<Portion, string> = {
  '0.5': '½',
  '0.75': '¾',
  '1': '1×',
  '1.5': '1½',
  '2': '2×',
};

type Props = { scale: number; onChange: (factor: number) => void };

/** One-tap portion scaling relative to the item's base estimate. */
export function PortionChips({ scale, onChange }: Props) {
  const active = PORTIONS.find((p) => Math.abs(Number(p) - scale) < 0.01) ?? null;
  return (
    <Chips
      options={PORTIONS}
      value={active}
      onChange={(p) => onChange(Number(p))}
      label={(p) => LABELS[p]}
    />
  );
}
