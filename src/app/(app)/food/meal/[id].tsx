/**
 * /food/meal/[id]: a confirmed meal, open for small edits, a favourite name, or removal.
 */
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Button, ConfirmButton, Screen, Text, TextField } from '@/components';
import { MealEditor } from '@/features/food/components/log/MealEditor';
import { draftFromRow } from '@/features/food/domain/nutrition';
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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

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
    return (
      <Screen>
        <Button label="Back" kind="quiet" onPress={() => router.back()} />
        <Text variant="note" tone="soft">
          this meal isn’t in your journal.
        </Text>
      </Screen>
    );
  }

  if (!meal || photos === null) return <Screen>{null}</Screen>;

  const favourite = async () => {
    const n = name.trim();
    if (!n) return;
    setError(null);
    try {
      await saveFavourite(id, n);
      setSaved(true);
      setNaming(false);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const remove = async () => {
    setError(null);
    try {
      await deleteMeal(id);
      router.replace('/food');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <MealEditor
      key={meal.updated_at}
      mealId={id}
      mode="edit"
      initialItems={meal.items.map(draftFromRow)}
      photos={photos}
      photoPaths={meal.photo_paths}
      mealType={meal.meal_type}
      eatenAt={meal.eaten_at}
      onSave={async (patch) => {
        await updateMeal(id, patch);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        router.back();
      }}
      footer={
        <View style={{ gap: t.space.md, paddingTop: t.space.lg }}>
          {saved ? (
            <Text variant="caption" tone="soft">
              kept as a favourite
            </Text>
          ) : naming ? (
            <View style={{ flexDirection: 'row', gap: t.space.sm, alignItems: 'center' }}>
              <TextField
                value={name}
                onChangeText={setName}
                placeholder="call it…"
                autoFocus
                returnKeyType="done"
                onSubmitEditing={favourite}
                style={{ flex: 1 }}
              />
              <Button label="keep" kind="quiet" disabled={!name.trim()} onPress={favourite} />
            </View>
          ) : (
            <Button label="save as favourite" kind="quiet" onPress={() => setNaming(true)} />
          )}
          <ConfirmButton
            label="delete this meal"
            confirmLabel="tap again to delete"
            kind="quiet"
            onConfirm={remove}
          />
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
