/**
 * /food/log/[mealId]: the AI's reading of the plate, ready to nudge and confirm.
 * Also finishes an unfinished draft: with photos and nothing written, it reads the plate again.
 */
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, EntryBar, LinkLabel, Screen, Text } from '@/components';
import { EntryPage } from '@/features/food/components/entry/EntryPage';
import { AnalyzingState } from '@/features/food/components/log/AnalyzingState';
import {
  type CachedAnalysis,
  clearAnalysis,
  getAnalysis,
} from '@/features/food/components/log/analysisCache';
import { takePhoto } from '@/features/food/components/log/camera';
import { EditorSkeleton } from '@/features/food/components/log/EditorSkeleton';
import { type AddedPhoto, MealEditor } from '@/features/food/components/log/MealEditor';
import { useArmed } from '@/features/food/components/log/useArmed';
import { aiItemToDraft, draftFromRow } from '@/features/food/domain/nutrition';
import { prepareForUpload } from '@/features/food/photo';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

type Reading = 'idle' | 'running' | 'failed';

export default function LogResults() {
  const t = useTheme();
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const { meals, loaded, load, analyze, uploadPhoto, confirmMeal, discardDraft, photoUrl } =
    useFood();
  // The camera screen leaves its reading here just before replacing the route.
  const [analysis, setAnalysis] = useState<CachedAnalysis | null>(() =>
    mealId ? getAnalysis(mealId) : null,
  );
  const [now] = useState(() => new Date().toISOString());
  const [photos, setPhotos] = useState<string[] | null>(null);
  const [reading, setReading] = useState<Reading>('idle');
  const readOnce = useRef(false);
  const discard = useArmed();
  const meal = meals.find((m) => m.id === mealId);

  useEffect(() => {
    if (!analysis && !loaded) load();
  }, [analysis, loaded, load]);

  const paths = analysis ? null : meal?.photo_paths;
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

  // A draft with photos and nothing written down yet: read the plate again.
  const needsReading =
    !analysis && meal != null && meal.photo_paths.length > 0 && meal.items.length === 0;

  const read = async () => {
    if (!meal || !mealId) return;
    setReading('running');
    try {
      const res = await analyze({ meal_id: mealId, photo_paths: meal.photo_paths });
      setAnalysis({
        items: res.items.map((ai, i) => aiItemToDraft(ai, i)),
        meal_type_guess: res.meal_type_guess,
        clarifying_question: res.clarifying_question,
        photo_uris: photos ?? [],
        photo_paths: meal.photo_paths,
      });
      setReading('idle');
    } catch {
      setReading('failed');
    }
  };

  useEffect(() => {
    if (!needsReading || photos === null || readOnce.current) return;
    readOnce.current = true;
    read();
    // Runs once the photos are ready; a retry goes through the "try again" link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsReading, photos]);

  if (!mealId || (!analysis && loaded && !meal)) {
    return (
      <Screen>
        <Text variant="note" tone="soft">
          this meal isn’t in your journal.
        </Text>
        <LinkLabel label="today" onPress={() => router.replace('/food')} />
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
    try {
      await discardDraft(mealId);
    } finally {
      router.replace('/food');
    }
  };

  /** Camera mode: one more shot, uploaded as the next index, then the whole plate re-read. */
  const onAddPhoto = async (currentPaths: string[]): Promise<AddedPhoto | null> => {
    const shot = await takePhoto();
    if (shot === 'denied') throw new Error('camera’s off for this app');
    if (!shot) return null;
    let uri = shot.uri;
    try {
      uri = (await prepareForUpload(shot.uri, shot.exif ?? undefined)).uri;
    } catch {
      // The original upload is fine when the resize fails.
    }
    const path = await uploadPhoto(mealId, uri, currentPaths.length);
    const all = [...currentPaths, path];
    const res = await analyze({ meal_id: mealId, photo_paths: all });
    return { uri, path, analysis: res };
  };

  if (analysis) {
    return (
      <MealEditor
        mealId={mealId}
        mode="confirm"
        initialItems={analysis.items}
        photos={analysis.photo_uris}
        photoPaths={analysis.photo_paths}
        mealType={analysis.meal_type_guess}
        eatenAt={meal?.eaten_at ?? now}
        eatenTz={meal?.eaten_tz}
        clarifyingQuestion={analysis.clarifying_question}
        onSave={onSave}
        onDiscard={onDiscard}
        onAddPhoto={analysis.photo_source === 'camera' ? onAddPhoto : undefined}
      />
    );
  }

  // Breathing paper while the meal and its signed photo URLs come back, never a blank page.
  if (!meal || photos === null) return <EditorSkeleton photo={(meal?.photo_paths.length ?? 1) > 0} />;

  if (needsReading && reading === 'failed') {
    return (
      <EntryPage
        title="couldn’t read that one"
        bar={
          <EntryBar
            // "discard · describe it" beside the pill overruns 375pt: "describe it" takes the line.
            line={
              <View style={[styles.lineLink, { marginLeft: -t.space.xs }]}>
                <LinkLabel
                  label="describe it"
                  onPress={() => router.replace(`/food/text?mealId=${mealId}`)}
                />
              </View>
            }
            links={
              <LinkLabel
                label={discard.armed ? 'tap again to discard' : 'discard'}
                tone={discard.armed ? 'ink' : 'soft'}
                onPress={() => discard.press(() => void onDiscard())}
              />
            }
            primary={<Button size="pill" label="try again" onPress={() => void read()} />}
          />
        }
      >
        <Text variant="body" tone="soft">
          try again, or describe it in words? the photo stays until you decide.
        </Text>
      </EntryPage>
    );
  }

  if (needsReading) {
    return (
      <Screen>
        <AnalyzingState uri={photos[0] ?? null} phase="looking" onCancel={() => void onDiscard()} />
      </Screen>
    );
  }

  return (
    <MealEditor
      mealId={mealId}
      mode="confirm"
      initialItems={meal.items.map(draftFromRow)}
      photos={photos}
      photoPaths={meal.photo_paths}
      mealType={meal.meal_type}
      eatenAt={meal.eaten_at}
      eatenTz={meal.eaten_tz}
      onSave={onSave}
      onDiscard={onDiscard}
    />
  );
}

const styles = StyleSheet.create({
  lineLink: { alignSelf: 'flex-start' },
});
