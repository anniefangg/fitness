import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Breathing, Button, EntryBar, LinkLabel, Text, TextField } from '@/components';
import { EntryPage } from '@/features/food/components/entry/EntryPage';
import { putAnalysis } from '@/features/food/components/log/analysisCache';
import { aiItemToDraft } from '@/features/food/domain/nutrition';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

/**
 * Describe a meal in words. Also the fallback when a photo failed: then
 * ?mealId= carries the existing draft so nothing is created twice.
 */
export default function DescribeMeal() {
  const t = useTheme();
  const { mealId: existingMealId } = useLocalSearchParams<{ mealId?: string }>();
  const { createDraft, analyze, discardDraft } = useFood();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The draft this page made, kept across a failed analysis so "try again" reuses it.
  const ownDraft = useRef<string | null>(null);

  const trimmed = text.trim();
  const canSubmit = trimmed.length > 0 && !busy;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    let mealId: string | null = existingMealId ?? ownDraft.current;
    try {
      if (!mealId) {
        mealId = await createDraft('text');
        ownDraft.current = mealId;
      }
      const result = await analyze({ meal_id: mealId, text: trimmed });
      putAnalysis(mealId, {
        items: result.items.map((ai, i) => aiItemToDraft(ai, i)),
        meal_type_guess: result.meal_type_guess,
        clarifying_question: result.clarifying_question,
        photo_uris: [],
        photo_paths: [],
      });
      router.replace(`/food/log/${mealId}`);
    } catch {
      // Only true when the draft itself never got made.
      setError(
        mealId
          ? 'that didn’t go through. try once more when you’re ready.'
          : 'that didn’t go through. nothing was saved, so try once more when you’re ready.',
      );
    } finally {
      setBusy(false);
    }
  };

  /** Cancel lets go of the draft this page made; a draft handed in stays its owner's. */
  const cancel = async () => {
    const id = ownDraft.current;
    ownDraft.current = null;
    try {
      if (id) await discardDraft(id);
    } finally {
      router.back();
    }
  };

  return (
    <EntryPage
      keyboard
      title="describe it"
      bar={
        <EntryBar
          line={
            error ? (
              <Text variant="note" tone="soft">
                {error}
              </Text>
            ) : busy ? (
              'working it out…'
            ) : undefined
          }
          links={
            <LinkLabel
              label="cancel"
              disabled={busy}
              style={busy ? styles.off : undefined}
              onPress={() => void cancel()}
            />
          }
          primary={
            <Button
              size="pill"
              label={error ? 'try again' : 'write it down'}
              kind={canSubmit ? 'primary' : 'quiet'}
              disabled={!canSubmit}
              onPress={() => void submit()}
            />
          }
        />
      }
    >
      <Breathing active={busy}>
        <TextField
          multiline
          autoFocus
          value={text}
          onChangeText={setText}
          editable={!busy}
          placeholder="two eggs on sourdough with butter"
          accessibilityLabel="describe the meal"
          style={[styles.field, { minHeight: t.size.fieldMinH }]}
        />
      </Breathing>
    </EntryPage>
  );
}

const styles = StyleSheet.create({
  field: { textAlignVertical: 'top' },
  off: { opacity: 0.4 },
});
