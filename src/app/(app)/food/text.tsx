import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';

import { Breathing, Button, EntryBar, LinkLabel, Text, TextField } from '@/components';
import { EntryPage } from '@/features/food/components/entry/EntryPage';
import { putAnalysis } from '@/features/food/components/log/analysisCache';
import { aiItemToDraft } from '@/features/food/domain/nutrition';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

/**
 * Describe a meal in words. Also the fallback when a photo failed: then
 * ?mealId= carries the existing draft so nothing is created twice, and its
 * photo rides through to the results page.
 */
export default function DescribeMeal() {
  const t = useTheme();
  const { mealId: existingMealId } = useLocalSearchParams<{ mealId?: string }>();
  const { meals, createDraft, analyze, discardDraft, photoUrl } = useFood();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The draft this page made, kept across a failed analysis so "try again" reuses it.
  const ownDraft = useRef<string | null>(null);
  // False once the page has gone, so an analysis that resolves after a swipe back
  // doesn't hand on a draft the cleanup below has already let go.
  const mounted = useRef(true);

  // Leaving any other way (swipe back, hardware back) lets the page's own draft go too,
  // so Today never shows a "still open" line for words that were never written.
  useEffect(
    () => () => {
      mounted.current = false;
      const id = ownDraft.current;
      ownDraft.current = null;
      if (id)
        useFood
          .getState()
          .discardDraft(id)
          .catch(() => {});
    },
    [],
  );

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
      // A failed photo's draft keeps its photo: the paths come through, resolved for display.
      const photoPaths = meals.find((m) => m.id === mealId)?.photo_paths ?? [];
      const [result, urls] = await Promise.all([
        analyze({ meal_id: mealId, text: trimmed }),
        Promise.all(photoPaths.map((p) => photoUrl(p).catch(() => null))),
      ]);
      // The page was left mid-analysis: its draft is already gone, so there is nothing to open.
      if (!mounted.current) return;
      putAnalysis(mealId, {
        items: result.items.map((ai, i) => aiItemToDraft(ai, i)),
        meal_type_guess: result.meal_type_guess,
        clarifying_question: result.clarifying_question,
        photo_uris: urls.filter((u): u is string => u != null),
        photo_paths: photoPaths,
      });
      // The draft is handed on; leaving must not discard it.
      ownDraft.current = null;
      router.replace(`/food/log/${mealId}`);
    } catch {
      // Only true when the draft itself never got made.
      setError(
        mealId
          ? 'that didn’t go through. try once more when you’re ready.'
          : 'that didn’t go through. nothing was saved, so try once more when you’re ready.',
      );
    } finally {
      if (mounted.current) setBusy(false);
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
      {/*
       * The page is the field: no card, no stroke, no radius, no inset. The cursor sits on
       * the paper itself, under the title and on its left edge, from there to the bar; the
       * placeholder is in the note face so the prompt reads as a pencilled example. A
       * TextInput has one font for placeholder and text, so the italic is swapped in only
       * while the field is empty.
       */}
      <Breathing active={busy} style={styles.fill}>
        <TextField
          multiline
          autoFocus
          value={text}
          onChangeText={setText}
          editable={!busy}
          placeholder="two eggs on sourdough with butter"
          accessibilityLabel="describe the meal"
          style={[
            styles.fill,
            styles.field,
            text.length === 0 ? { fontFamily: t.type.note.fontFamily } : null,
          ]}
        />
      </Breathing>
    </EntryPage>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  field: {
    textAlignVertical: 'top',
    backgroundColor: 'transparent',
    borderWidth: 0,
    borderRadius: 0,
    padding: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    // The page is the field, so the browser's focus ring would frame the whole page on web.
    // (A solid outline of no width: React Native's types have no 'none'.)
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  off: { opacity: 0.4 },
});
