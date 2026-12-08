/**
 * /food/log?mode=camera|library&hint=label&barcode=…. Opens the picker on mount, uploads,
 * analyses, then hands off to /food/log/[mealId]. The screen itself is just the photo, breathing.
 */
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';

import { Button, EntryBar, LinkLabel, Screen, Text } from '@/components';
import { EntryPage } from '@/features/food/components/entry/EntryPage';
import { goToday } from '@/features/food/components/nav';
import { AnalyzingState } from '@/features/food/components/log/AnalyzingState';
import { putAnalysis } from '@/features/food/components/log/analysisCache';
import { LABEL_HINT, takePhoto } from '@/features/food/components/log/camera';
import { useArmed } from '@/features/food/components/log/useArmed';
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
  const params = useLocalSearchParams<{ mode?: string; hint?: string; barcode?: string }>();
  const mode: Mode = params.mode === 'library' ? 'library' : 'camera';
  const hint = params.hint === 'label' ? LABEL_HINT : undefined;
  // A scanned code that wasn't in the database rides along, so the item keeps it.
  const barcode = params.barcode || null;
  const { createDraft, uploadPhoto, analyze, discardDraft } = useFood();
  const [step, setStep] = useState<Step>({ kind: 'picking' });
  const started = useRef(false);
  const prepared = useRef<Prepared[]>([]);
  const draftId = useRef<string | null>(null);
  const discardLink = useArmed();

  const pick = async (which: Mode): Promise<ImagePicker.ImagePickerAsset[] | 'denied' | null> => {
    if (which === 'camera') {
      const shot = await takePhoto();
      return shot === 'denied' ? 'denied' : shot ? [shot] : null;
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
      const res = await analyze({ meal_id: mealId, photo_paths: paths, hint });
      putAnalysis(mealId, {
        items: res.items.map((ai, i) => ({
          ...aiItemToDraft(ai, i),
          barcode: barcode && i === 0 ? barcode : null,
        })),
        meal_type_guess: res.meal_type_guess,
        clarifying_question: res.clarifying_question,
        photo_uris: photos.map((p) => p.uri),
        photo_paths: paths,
        photo_source: mode,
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

  /** Let the plate go: drop the draft (and its photos) and return to today. */
  const discard = async () => {
    const id = draftId.current;
    try {
      if (id) await discardDraft(id);
    } finally {
      goToday();
    }
  };

  if (step.kind === 'working') {
    return <AnalyzingState uri={step.uri} phase={step.phase} onCancel={() => void discard()} />;
  }

  if (step.kind === 'denied') {
    return (
      <EntryPage
        title="the camera is off"
        bar={
          <EntryBar
            links={<LinkLabel label="cancel" onPress={() => router.back()} />}
            primary={
              <Button size="pill" label="choose from library" onPress={() => start('library')} />
            }
          />
        }
      >
        {/* The settings door lives in the sentence; the bar is "cancel" + the library pill. */}
        <Text variant="body" tone="soft">
          taking a photo needs the camera. you can turn it on in{' '}
          <Text
            accessibilityRole="link"
            accessibilityLabel="open settings"
            onPress={() => void Linking.openSettings()}
          >
            settings
          </Text>
          , pick a photo you already have, or just{' '}
          <Text
            accessibilityRole="link"
            accessibilityLabel="describe it"
            onPress={() => router.replace('/food/text')}
          >
            describe it
          </Text>{' '}
          in words.
        </Text>
      </EntryPage>
    );
  }

  if (step.kind === 'failed') {
    return (
      <EntryPage
        title="couldn’t read that one"
        bar={
          <EntryBar
            line={discardLink.armed ? 'tap again to let it go' : ' '}
            links={
              <LinkLabel
                label="let it go"
                tone={discardLink.armed ? 'ink' : 'soft'}
                onPress={() => discardLink.press(() => void discard())}
              />
            }
            primary={<Button size="pill" label="try again" onPress={() => void run()} />}
          />
        }
      >
        {/* The second path lives in the sentence, so the bar stays "let it go" + "try again". */}
        <Text variant="body" tone="soft">
          try again, or{' '}
          <Text
            accessibilityRole="link"
            accessibilityLabel="describe it"
            onPress={() =>
              router.replace(step.mealId ? `/food/text?mealId=${step.mealId}` : '/food/text')
            }
          >
            describe it
          </Text>{' '}
          in words? the photo stays until you decide.
        </Text>
      </EntryPage>
    );
  }

  // Picking: the system sheet is up; keep the page blank paper behind it.
  return <Screen>{null}</Screen>;
}
