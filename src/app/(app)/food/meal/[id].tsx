/**
 * /food/meal/[id]: a confirmed meal, open for small edits, a favourite name, or removal.
 */
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, EntryBar, LinkLabel, LinkRow, Text, TextField } from '@/components';
import { EntryPage } from '@/features/food/components/entry/EntryPage';
import { goToday } from '@/features/food/components/nav';
import { EditorSkeleton } from '@/features/food/components/log/EditorSkeleton';
import { MealEditor } from '@/features/food/components/log/MealEditor';
import { useArmed } from '@/features/food/components/log/useArmed';
import { draftFromRow } from '@/features/food/domain/nutrition';
import { softError } from '@/features/food/format';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

export default function MealDetail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { meals, loaded, load, updateMeal, deleteMeal, saveFavourite, photoUrl } = useFood();
  const meal = meals.find((m) => m.id === id);
  const [photos, setPhotos] = useState<string[] | null>(null);
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const remove = useArmed();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

  // The editor compares its items to these by identity to know whether anything changed,
  // so they are rebuilt only when the meal itself was saved, never on a parent re-render
  // (arming "delete", naming a favourite) that would otherwise make "cancel" ask twice.
  const rows = meal?.items;
  const updatedAt = meal?.updated_at;
  const initialItems = useMemo(
    () => (rows ?? []).map(draftFromRow),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [updatedAt],
  );

  const paths = meal?.photo_paths;
  useEffect(() => {
    if (!paths) return;
    let live = true;
    Promise.all(paths.map((p) => photoUrl(p).catch(() => null))).then((urls) => {
      if (live) setPhotos(urls.filter((u): u is string => u != null));
    });
    return () => {
      live = false;
    };
  }, [paths, photoUrl]);

  if (!id || (loaded && !meal)) {
    // The one end state that used to carry its link at the top; now an entry page with a bar.
    return (
      <EntryPage
        title="this meal isn’t in your journal"
        bar={
          <EntryBar
            primary={
              <Button size="pill" label="today" onPress={goToday} />
            }
          />
        }
      >
        {null}
      </EntryPage>
    );
  }

  // Breathing paper while the signed photo URLs come back, never a blank page.
  if (!meal || photos === null)
    return <EditorSkeleton photo={(meal?.photo_paths.length ?? 1) > 0} />;

  const favourite = async () => {
    const n = name.trim();
    if (!n) return;
    setError(null);
    try {
      await saveFavourite(id, n);
      setSaved(true);
      setNaming(false);
    } catch (e) {
      setError(softError((e as Error).message));
    }
  };

  const deleteIt = async () => {
    setError(null);
    try {
      await deleteMeal(id);
      router.replace('/food');
    } catch (e) {
      setError(softError((e as Error).message));
    }
  };

  return (
    <MealEditor
      key={meal.updated_at}
      mealId={id}
      mode="edit"
      initialItems={initialItems}
      photos={photos}
      photoPaths={meal.photo_paths}
      mealType={meal.meal_type}
      eatenAt={meal.eaten_at}
      eatenTz={meal.eaten_tz}
      onSave={async (patch) => {
        await updateMeal(id, patch);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        router.back();
      }}
      onCancel={() => router.back()}
      footer={
        <View style={{ gap: t.space.sm, paddingTop: t.space.md }}>
          {naming ? (
            <View style={[styles.row, { gap: t.space.md }]}>
              <TextField
                value={name}
                onChangeText={setName}
                placeholder="call it…"
                autoFocus
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={favourite}
                style={styles.fill}
              />
              <LinkRow>
                <LinkLabel label="keep" tone="ink" disabled={!name.trim()} onPress={favourite} />
                <LinkLabel label="not now" onPress={() => setNaming(false)} />
              </LinkRow>
            </View>
          ) : (
            <LinkRow>
              {/* Armed, the delete link takes the row: both phrases don't fit at 375pt. */}
              {remove.armed ? null : saved ? (
                <Text variant="caption" tone="soft">
                  kept as a favourite
                </Text>
              ) : (
                <LinkLabel label="save as favourite" onPress={() => setNaming(true)} />
              )}
              <LinkLabel
                label={remove.armed ? 'tap again to delete' : 'delete this meal'}
                tone={remove.armed ? 'ink' : 'soft'}
                onPress={() => remove.press(() => void deleteIt())}
              />
            </LinkRow>
          )}
          {error ? (
            <Text variant="note" tone="soft">
              {error}
            </Text>
          ) : null}
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  fill: { flex: 1 },
});
