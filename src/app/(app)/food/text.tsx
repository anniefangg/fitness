import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { Button, Screen, Text, TextField } from '@/components';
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
    <Screen>
      <KeyboardAvoidingView
        style={[styles.fill, { gap: t.space.lg }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={{ gap: t.space.xs }}>
          <Text variant="label" tone="soft">
            food
          </Text>
          <Text variant="display">describe it</Text>
        </View>

        <TextField
          multiline
          autoFocus
          value={text}
          onChangeText={setText}
          editable={!busy}
          placeholder="two eggs on sourdough with butter"
          accessibilityLabel="describe the meal"
          style={{ minHeight: 140, textAlignVertical: 'top' }}
        />

        <View style={styles.fill} />

        <View style={{ gap: t.space.sm }}>
          {busy ? (
            <Text variant="caption" tone="soft" style={styles.center}>
              working it out…
            </Text>
          ) : null}
          {error ? (
            <Text variant="note" tone="soft">
              {error}
            </Text>
          ) : null}
          <Button
            label={error ? 'try again' : 'write it down'}
            busy={busy}
            disabled={!canSubmit}
            onPress={submit}
          />
          <Button label="cancel" kind="quiet" onPress={() => router.back()} disabled={busy} />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { textAlign: 'center' },
});
