import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { localDay } from '@/domain';

/**
 * Today's local date as reactive state. Never call localDay() during render:
 * React Compiler memoises zero-argument calls, so "today" would freeze and a
 * check-in made after midnight would look like it was in the future.
 */
export function useToday(): string {
  const [today, setToday] = useState(localDay);

  useEffect(() => {
    const refresh = () => setToday(localDay());
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timer = setTimeout(refresh, midnight.getTime() - now.getTime() + 1000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [today]);

  return today;
}
