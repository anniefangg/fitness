import { useLocalSearchParams } from 'expo-router';

import { DaySwiper } from '@/features/food/components/DaySwiper';
import { isDayString } from '@/features/food/format';
import { useToday } from '@/hooks/useToday';

/** Today's page. `?day=YYYY-MM-DD` opens another day on the same page. */
export default function FoodToday() {
  const today = useToday();
  const { day } = useLocalSearchParams<{ day?: string }>();
  return <DaySwiper day={isDayString(day) ? day : today} today={today} />;
}
