import { DiaryRow } from './DiaryRow';

type Props = {
  title: string;
  dayLabel: string;
  kcal: number;
  /**
   * The meal's first photo path; null for a text meal in a list that has photos (the slot
   * stays, empty); undefined when no recent has one, so the list reserves no column.
   */
  thumb?: string | null;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
};

/** One past meal in the "recent" list: title, which day, its kcal, and its photo, as on Today. */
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
