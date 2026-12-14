import { Redirect, useLocalSearchParams } from 'expo-router';

import { DaySwiper } from '@/features/food/components/DaySwiper';
import { isDayString } from '@/features/food/format';
import { useToday } from '@/hooks/useToday';

/** A past day's page: the same page as today, titled by its date, with no log pill. */
export default function FoodDay() {
  const today = useToday();
  const { day } = useLocalSearchParams<{ day: string }>();
  if (!isDayString(day)) return <Redirect href="/food" />;
  return <DaySwiper day={day} today={today} />;
}
