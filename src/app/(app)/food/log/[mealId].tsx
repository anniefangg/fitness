/**
 * /food/log/[mealId]: the AI's reading of the plate, ready to nudge and confirm.
 * Also finishes an unfinished draft when the camera screen's cache is gone.
 */
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { Button, Screen, Text } from '@/components';
import { clearAnalysis, getAnalysis } from '@/features/food/components/log/analysisCache';
import { MealEditor } from '@/features/food/components/log/MealEditor';
import { draftFromRow } from '@/features/food/domain/nutrition';
import { useFood } from '@/features/food/store';

export default function LogResults() {
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const { meals, loaded, load, confirmMeal, discardDraft, photoUrl } = useFood();
  // Read once: the camera screen put it there just before replacing the route.
  const [cached] = useState(() => (mealId ? getAnalysis(mealId) : null));
  const [now] = useState(() => new Date().toISOString());
  const [photos, setPhotos] = useState<string[] | null>(null);
  const meal = meals.find((m) => m.id === mealId);

  useEffect(() => {
    if (!cached && !loaded) load();
  }, [cached, loaded, load]);

  const paths = cached ? null : meal?.photo_paths;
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

  if (!mealId || (!cached && loaded && !meal)) {
    return (
      <Screen>
        <Button label="Back" kind="quiet" onPress={() => router.back()} />
        <Text variant="note" tone="soft">
          this meal isn’t in your journal.
        </Text>
      </Screen>
    );
  }

  const onSave = async (patch: Parameters<typeof confirmMeal>[1]) => {
    await confirmMeal(mealId, patch);
    clearAnalysis(mealId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    router.replace('/food');
  };
  const onDiscard = async () => {
    clearAnalysis(mealId);
    await discardDraft(mealId);
    router.replace('/food');
  };

  if (cached) {
    return (
      <MealEditor
        mealId={mealId}
        mode="confirm"
        initialItems={cached.items}
        photos={cached.photo_uris}
        photoPaths={cached.photo_paths}
        mealType={cached.meal_type_guess}
        eatenAt={meal?.eaten_at ?? now}
        clarifyingQuestion={cached.clarifying_question}
        onSave={onSave}
        onDiscard={onDiscard}
      />
    );
  }

  if (!meal || photos === null) return <Screen>{null}</Screen>;

  return (
    <MealEditor
      mealId={mealId}
      mode="confirm"
      initialItems={meal.items.map(draftFromRow)}
      photos={photos}
      photoPaths={meal.photo_paths}
      mealType={meal.meal_type}
      eatenAt={meal.eaten_at}
      onSave={onSave}
      onDiscard={onDiscard}
    />
  );
}
