import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LinkLabel, Text } from '@/components';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

export const UNDO_MS = 5000;

export type Logged = { mealId: string; name: string };

/**
 * Keeps the meal that was just logged for five seconds so it can be undone.
 * `undo` deletes it through the store; the line clears itself afterwards or
 * when the timer runs out.
 */
export function useUndoLog() {
  const deleteMeal = useFood((s) => s.deleteMeal);
  const [logged, setLogged] = useState<Logged | null>(null);
  const [undoing, setUndoing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => clearTimer, []);

  const show = useCallback((next: Logged) => {
    clearTimer();
    setError(null);
    setLogged(next);
    timer.current = setTimeout(() => setLogged(null), UNDO_MS);
  }, []);

  const undo = useCallback(async () => {
    if (!logged || undoing) return;
    clearTimer();
    setUndoing(true);
    try {
      await deleteMeal(logged.mealId);
      setLogged(null);
    } catch {
      setError('couldn’t take that back just now. it can be removed from its page.');
      setLogged(null);
    } finally {
      setUndoing(false);
    }
  }, [deleteMeal, logged, undoing]);

  const dismiss = useCallback(() => {
    clearTimer();
    setLogged(null);
    setError(null);
  }, []);

  return { logged, undoing, error, show, undo, dismiss };
}

type Props = {
  logged: Logged | null;
  undoing?: boolean;
  error?: string | null;
  onUndo: () => void;
};

/** "logged usual breakfast · undo", quiet, on one line. Renders nothing when idle. */
export function UndoLine({ logged, undoing, error, onUndo }: Props) {
  const t = useTheme();
  if (error) {
    return (
      <Text variant="note" tone="soft">
        {error}
      </Text>
    );
  }
  if (!logged) return null;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.row, { gap: t.space.xs, paddingVertical: t.space.xs }]}
    >
      <Text variant="caption" tone="soft" numberOfLines={1} style={styles.shrink}>
        {undoing ? 'taking it back…' : `logged ${logged.name}`}
      </Text>
      {undoing ? null : (
        <>
          <Text variant="caption" tone="faint">
            ·
          </Text>
          <LinkLabel label="undo" tone="ink" onPress={onUndo} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  shrink: { flexShrink: 1 },
});
