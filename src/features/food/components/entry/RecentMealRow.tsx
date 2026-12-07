import { DiaryRow } from './DiaryRow';

type Props = {
  title: string;
  dayLabel: string;
  kcal: number;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
};

/** One past meal in the "recent" list: title, which day, and its kcal on the right. */
export function RecentMealRow({ title, dayLabel, kcal, onPress, busy, disabled }: Props) {
  return (
    <DiaryRow
      title={title}
      caption={dayLabel}
      kcal={kcal}
      busy={busy}
      disabled={disabled}
      accessibilityLabel={`log ${title} again`}
      onPress={onPress}
    />
  );
}
