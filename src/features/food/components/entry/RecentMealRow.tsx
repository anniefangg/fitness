import { DiaryRow, type ThumbSlot } from '@/features/food/components/DiaryRow';

type Props = {
  title: string;
  dayLabel: string;
  kcal: number;
  /** The per-list thumb slot: the meal's first photo path, `null` for none in a list that has some, `'none'` otherwise. */
  thumb: ThumbSlot;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
};

/** One past meal in the "recent" list as the one `DiaryRow`: title over which day, its kcal, its photo. */
export function RecentMealRow({ title, dayLabel, kcal, thumb, onPress, busy, disabled }: Props) {
  return (
    <DiaryRow
      title={title}
      caption={dayLabel}
      kcal={kcal}
      thumb={thumb}
      busy={busy}
      disabled={disabled}
      accessibilityLabel={`log ${title} again`}
      onPress={onPress}
    />
  );
}
