import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { LinkLabel, Text } from '@/components';
import { useFood } from '@/features/food/store';

export type Logged = { mealId: string; name: string };

/**
 * Keeps the meal that was just logged so it can be undone. The line lives in the
 * page's bottom bar and stays until "done", undo, or the next log replaces it; it
 * never races a clock. `undo` deletes the meal through the store and says whether
 * it went, so the page can forget the meal it logged.
 */
export function useUndoLog() {
  const deleteMeal = useFood((s) => s.deleteMeal);
  const [logged, setLogged] = useState<Logged | null>(null);
  const [undoing, setUndoing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const show = useCallback((next: Logged) => {
    setError(null);
    setLogged(next);
  }, []);

  const undo = useCallback(async (): Promise<boolean> => {
    if (!logged || undoing) return false;
    setUndoing(true);
    try {
      await deleteMeal(logged.mealId);
      setLogged(null);
      return true;
    } catch {
      setError('couldn’t take that back just now. it can be removed from its page.');
      setLogged(null);
      return false;
    } finally {
      setUndoing(false);
    }
  }, [deleteMeal, logged, undoing]);

  const dismiss = useCallback(() => {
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

/**
 * "logged usual breakfast · undo", quiet, on one line: the " ·" is part of the caption at
 * word spacing and the link's own 4pt padding is the space after it (one dot rule), so
 * nothing else sits between them. Renders nothing when idle.
 */
export function UndoLine({ logged, undoing, error, onUndo }: Props) {
  if (error) {
    return (
      <Text variant="note" tone="soft">
        {error}
      </Text>
    );
  }
  if (!logged) return null;
  return (
    <View accessibilityLiveRegion="polite" style={styles.row}>
      <Text variant="caption" tone="soft" numberOfLines={1} style={styles.shrink}>
        {undoing ? 'taking it back…' : `logged ${logged.name}`}
        {undoing ? null : (
          <Text
            variant="caption"
            tone="faint"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            {' ·'}
          </Text>
        )}
      </Text>
      {undoing ? null : <LinkLabel label="undo" tone="ink" onPress={onUndo} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  shrink: { flexShrink: 1 },
});
