import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Breathing, Text, TextField } from '@/components';
import { EntryBar } from '@/features/food/components/entry/EntryBar';
import { EntryPage } from '@/features/food/components/entry/EntryPage';
import { putAnalysis } from '@/features/food/components/log/analysisCache';
import { aiItemToDraft } from '@/features/food/domain/nutrition';
import { fmtLongDate } from '@/features/food/format';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';

/**
 * Describe a meal in words. Also the fallback when a photo failed: then
 * ?mealId= carries the existing draft so nothing is created twice.
 */
export default function DescribeMeal() {
  const today = useToday();
  const { mealId: existingMealId } = useLocalSearchParams<{ mealId?: string }>();
  const { createDraft, analyze } = useFood();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = text.trim();
  const canSubmit = trimmed.length > 0 && !busy;

  const submit = async () => {
    if (!canSubmit) return;
    setBusy(true);
    setError(null);
    try {
      const mealId = existingMealId ?? (await createDraft('text'));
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
      setError('that didn’t go through. nothing was saved, so try once more when you’re ready.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <EntryPage
      keyboard
      eyebrow={fmtLongDate(today)}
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
          cancel={{ label: 'cancel', onPress: () => router.back(), disabled: busy }}
          primary={{
            label: error ? 'try again' : 'write it down',
            onPress: submit,
            disabled: !canSubmit,
          }}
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
          style={styles.field}
        />
      </Breathing>
    </EntryPage>
  );
}

const styles = StyleSheet.create({
  field: { minHeight: 200, textAlignVertical: 'top' },
});
