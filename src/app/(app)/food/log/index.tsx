/**
 * /food/log?mode=camera|library. Opens the picker on mount, uploads, analyses,
 * then hands off to /food/log/[mealId]. The screen itself is just the photo, breathing.
 */
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { Button, Screen, Text } from '@/components';
import { AnalyzingState } from '@/features/food/components/log/AnalyzingState';
import { putAnalysis } from '@/features/food/components/log/analysisCache';
import { aiItemToDraft } from '@/features/food/domain/nutrition';
import { prepareForUpload } from '@/features/food/photo';
import { useFood } from '@/features/food/store';

type Mode = 'camera' | 'library';
type Step =
  | { kind: 'picking' }
  | { kind: 'working'; phase: 'looking' | 'writing'; uri: string | null }
  | { kind: 'denied' }
  | { kind: 'failed'; mealId: string | null; uri: string | null };

type Prepared = { uri: string; takenAt: string | null };

const earliest = (photos: Prepared[]) =>
  photos
    .map((p) => p.takenAt)
    .filter((d): d is string => d != null)
    .sort()[0] ?? null;

export default function LogPhoto() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode: Mode = params.mode === 'library' ? 'library' : 'camera';
  const { createDraft, uploadPhoto, analyze, discardDraft } = useFood();
  const [step, setStep] = useState<Step>({ kind: 'picking' });
  const started = useRef(false);
  const prepared = useRef<Prepared[]>([]);
  const draftId = useRef<string | null>(null);

  const pick = async (which: Mode): Promise<ImagePicker.ImagePickerAsset[] | 'denied' | null> => {
    if (which === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return 'denied';
      const res = await ImagePicker.launchCameraAsync({
        quality: 0.9,
        exif: true,
        allowsMultipleSelection: false,
      });
      return res.canceled ? null : res.assets;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 4,
      exif: true,
    });
    return res.canceled ? null : res.assets;
  };

  /** Upload + analyse the prepared photos, reusing the draft on retry. */
  const run = async () => {
    const photos = prepared.current;
    const first = photos[0]?.uri ?? null;
    setStep({ kind: 'working', phase: 'looking', uri: first });
    try {
      const mealId =
        draftId.current ??
        (await createDraft('photo', earliest(photos) ?? new Date().toISOString()));
      draftId.current = mealId;
      const paths: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        paths.push(await uploadPhoto(mealId, photos[i].uri, i));
      }
      setStep({ kind: 'working', phase: 'writing', uri: first });
      const res = await analyze({ meal_id: mealId, photo_paths: paths });
      putAnalysis(mealId, {
        items: res.items.map((ai, i) => aiItemToDraft(ai, i)),
        meal_type_guess: res.meal_type_guess,
        clarifying_question: res.clarifying_question,
        photo_uris: photos.map((p) => p.uri),
        photo_paths: paths,
      });
      router.replace(`/food/log/${mealId}`);
    } catch {
      setStep({ kind: 'failed', mealId: draftId.current, uri: first });
    }
  };

  const start = async (which: Mode) => {
    setStep({ kind: 'picking' });
    let assets: ImagePicker.ImagePickerAsset[] | 'denied' | null;
    try {
      assets = await pick(which);
    } catch {
      assets = null;
    }
    if (assets === 'denied') {
      setStep({ kind: 'denied' });
      return;
    }
    if (!assets || assets.length === 0) {
      router.back();
      return;
    }
    setStep({ kind: 'working', phase: 'looking', uri: assets[0].uri });
    try {
      prepared.current = await Promise.all(
        assets.map((a) => prepareForUpload(a.uri, a.exif ?? undefined)),
      );
    } catch {
      prepared.current = assets.map((a) => ({ uri: a.uri, takenAt: null }));
    }
    await run();
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    start(mode);
    // Runs once on mount: the picker must not reopen on re-render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const discard = async () => {
    const id = draftId.current;
    try {
      if (id) await discardDraft(id);
    } finally {
      router.back();
    }
  };

  if (step.kind === 'working') {
    return (
      <Screen>
        <AnalyzingState uri={step.uri} phase={step.phase} />
      </Screen>
    );
  }

  if (step.kind === 'denied') {
    return (
      <Screen>
        <View style={{ flex: 1 }} />
        <Text variant="body">camera’s off for this app. you can turn it on in Settings.</Text>
        <Button label="choose from library" onPress={() => start('library')} />
        <Button label="not now" kind="quiet" onPress={() => router.back()} />
      </Screen>
    );
  }

  if (step.kind === 'failed') {
    return (
      <Screen>
        <View style={{ flex: 1 }} />
        <Text variant="body">couldn’t read that one. try again, or describe it?</Text>
        <Button label="try again" onPress={run} />
        <Button
          label="describe it"
          kind="quiet"
          onPress={() =>
            router.replace(step.mealId ? `/food/text?mealId=${step.mealId}` : '/food/text')
          }
        />
        <Button label="discard" kind="quiet" onPress={discard} />
      </Screen>
    );
  }

  // Picking: the system sheet is up; keep the page blank paper behind it.
  return <Screen>{null}</Screen>;
}
