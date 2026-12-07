import { useCallback, useEffect, useState } from 'react';

/** How long a two-tap link stays armed before it quietly disarms itself. */
export const ARMED_MS = 4000;

/**
 * The module's two-tap rule for anything that throws something away: the first tap
 * arms ("tap again to …"), the second acts, and it disarms on its own after a moment.
 */
export function useArmed(ms = ARMED_MS) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), ms);
    return () => clearTimeout(timer);
  }, [armed, ms]);

  const press = useCallback(
    (act: () => void) => {
      if (armed) {
        setArmed(false);
        act();
      } else setArmed(true);
    },
    [armed],
  );

  const disarm = useCallback(() => setArmed(false), []);

  return { armed, press, disarm };
}
