import { Redirect, useLocalSearchParams } from 'expo-router';

import { DayPage } from '@/features/food/components/DayPage';
import { isDayString } from '@/features/food/format';
import { useToday } from '@/hooks/useToday';

/** A past day's page: the same page as today, titled by its date, with no log pill. */
export default function FoodDay() {
  const today = useToday();
  const { day } = useLocalSearchParams<{ day: string }>();
  if (!isDayString(day)) return <Redirect href="/food" />;
  return <DayPage day={day} today={today} />;
}
