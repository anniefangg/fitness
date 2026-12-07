import { Chips } from '@/components';
import { MEAL_TYPES, type MealType } from '@/features/food/domain/types';

type Props = { value: MealType; onChange: (value: MealType) => void };

export function MealTypeChips({ value, onChange }: Props) {
  return <Chips options={MEAL_TYPES} value={value} onChange={onChange} />;
}
