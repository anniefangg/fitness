import { formatTime } from '@/features/food/domain/day';
import { mealKcal, mealTitleShort } from '@/features/food/domain/summary';

import type { Meal } from '../domain/types';
import { fmtKcal } from '../format';
import { DiaryRow } from './DiaryRow';

/** The row and its thumb live in `DiaryRow`; re-exported so older imports keep working. */
export { Thumb, usePhotoUrl } from './DiaryRow';

/** @deprecated use `fmtKcal` from features/food/format. Kept so older call sites compile. */
export const formatKcal = fmtKcal;

type Props = {
  meal: Meal;
  tz: string;
  /** Any meal in this list has a photo (the page computes it once; see `Thumb`). */
  hasPhotos: boolean;
  onPress: () => void;
};

/** One meal as a `DiaryRow`: the short title over its time, kcal, the per-list thumb slot. */
export function MealCard({ meal, tz, hasPhotos, onPress }: Props) {
  return (
    <DiaryRow
      title={mealTitleShort(meal)}
      caption={formatTime(meal.eaten_at, tz)}
      kcal={mealKcal(meal)}
      thumb={hasPhotos ? (meal.photo_paths[0] ?? null) : 'none'}
      onPress={onPress}
    />
  );
}
