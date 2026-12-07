import { Chip, ChipRow, Chips } from '@/components';

export const PORTIONS = ['0.5', '0.75', '1', '1.5', '2'] as const;
type Portion = (typeof PORTIONS)[number];

const LABELS: Record<Portion, string> = {
  '0.5': '½',
  '0.75': '¾',
  '1': '1',
  '1.5': '1½',
  '2': '2',
};

/** The three portions worth a tap on the row itself. */
export const INLINE_PORTIONS = ['0.5', '1', '2'] as const satisfies readonly Portion[];

const activeOf = (scale: number) =>
  PORTIONS.find((p) => Math.abs(Number(p) - scale) < 0.01) ?? null;

type Props = { scale: number; onChange: (factor: number) => void };

/** All five portions, relative to the item's base estimate, inside the expanded editor. */
export function PortionChips({ scale, onChange }: Props) {
  return (
    <Chips
      options={PORTIONS}
      value={activeOf(scale)}
      onChange={(p) => onChange(Number(p))}
      label={(p) => LABELS[p]}
    />
  );
}

/** ½ · 1 · 2 as small 32pt pills on a collapsed row; the active one is filled. */
export function InlinePortions({ scale, onChange }: Props) {
  const active = activeOf(scale);
  return (
    <ChipRow>
      {INLINE_PORTIONS.map((p) => (
        <Chip
          key={p}
          size="sm"
          label={LABELS[p]}
          accessibilityLabel={`portion ${LABELS[p]}`}
          selected={p === active}
          hitSlop={{ top: 6, bottom: 6 }}
          onPress={() => onChange(Number(p))}
        />
      ))}
    </ChipRow>
  );
}
