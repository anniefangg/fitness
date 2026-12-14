/**
 * /food/roll: today's photos from the camera roll. Tap the ones that were food; each
 * moves up to the tray. "add" turns every chosen photo into its own draft meal, timed by
 * when the photo was taken. One photo goes straight to its reading; several wait under
 * "still open" on today. Nothing counts until each is confirmed.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking } from 'react-native';

import { Breathing, Button, EntryBar, LinkLabel, LinkRow, Text } from '@/components';
import { EntryPage } from '@/features/food/components/entry/EntryPage';
import { RollPicker } from '@/features/food/components/entry/RollPicker';
import { goToday } from '@/features/food/components/nav';
import { deviceTimeZone } from '@/features/food/domain/day';
import { byTakenAsc, type RollPhoto } from '@/features/food/domain/roll';
import { prepareForUpload } from '@/features/food/photo';
import { loadDayPhotos, type RollResult } from '@/features/food/roll';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';

/** The device zone, read once outside render. */
const TZ = deviceTimeZone();

type Loaded = RollResult | { kind: 'loading' } | { kind: 'failed' };

const openLibrary = () => router.replace({ pathname: '/food/log', params: { mode: 'library' } });

export default function FoodRoll() {
  const today = useToday();
  const { createDraft, uploadPhoto, discardDraft } = useFood();
  const [roll, setRoll] = useState<Loaded>({ kind: 'loading' });
  const [chosen, setChosen] = useState<string[]>([]);
  const [progress, setProgress] = useState<{ done: number; of: number } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    loadDayPhotos(today, TZ)
      .then((r) => {
        if (live) setRoll(r);
      })
      .catch(() => {
        if (live) setRoll({ kind: 'failed' });
      });
    return () => {
      live = false;
    };
  }, [today]);

  const photos: readonly RollPhoto[] = roll.kind === 'ok' ? roll.photos : [];
  const busy = progress !== null;

  /** One photo → one draft meal with that photo, eaten when it was taken. */
  const addOne = async (photo: RollPhoto): Promise<string> => {
    let uri = photo.uri;
    try {
      uri = (await prepareForUpload(photo.uri)).uri;
    } catch {
      // The original uploads fine when the resize fails.
    }
    const mealId = await createDraft('photo', photo.takenAt);
    try {
      await uploadPhoto(mealId, uri, 0);
    } catch (e) {
      // Don't leave an empty draft behind.
      await discardDraft(mealId).catch(() => undefined);
      throw e;
    }
    return mealId;
  };

  const add = async (ids: readonly string[], all: readonly RollPhoto[]) => {
    const picked = all.filter((p) => ids.includes(p.id)).sort(byTakenAsc);
    if (picked.length === 0) return;
    setNotice(null);
    const added: string[] = [];
    const left: string[] = [];
    for (let i = 0; i < picked.length; i++) {
      setProgress({ done: i, of: picked.length });
      try {
        added.push(await addOne(picked[i]));
      } catch {
        left.push(picked[i].id);
      }
    }
    setProgress(null);
    if (left.length > 0) {
      // What made it is already on today; what didn't stays in the tray to try again.
      setChosen(left);
      setNotice(
        left.length === 1
          ? 'one didn’t go through. try again?'
          : 'some didn’t go through. try again?',
      );
      return;
    }
    if (added.length === 1) router.replace(`/food/log/${added[0]}`);
    else goToday();
  };

  if (roll.kind === 'denied' || roll.kind === 'unavailable' || roll.kind === 'failed') {
    return (
      <EntryPage
        title={roll.kind === 'denied' ? 'photos are off' : 'no camera roll here'}
        bar={
          <EntryBar
            links={<LinkLabel label="cancel" onPress={() => router.back()} />}
            primary={<Button size="pill" label="choose a photo" onPress={openLibrary} />}
          />
        }
      >
        {roll.kind === 'denied' ? (
          <Text variant="body" tone="soft">
            showing today’s photos needs your library. you can turn it on in{' '}
            <Text
              accessibilityRole="link"
              accessibilityLabel="open settings"
              onPress={() => void Linking.openSettings()}
            >
              settings
            </Text>
            , or choose one photo at a time instead.
          </Text>
        ) : (
          <Text variant="body" tone="soft">
            today’s photos can’t be read here. you can still choose a photo yourself.
          </Text>
        )}
      </EntryPage>
    );
  }

  const count = chosen.length;
  const line = progress
    ? `putting ${progress.done + 1} of ${progress.of} in…`
    : (notice ?? (count > 1 ? 'they’ll wait under still open on today' : ' '));

  return (
    <EntryPage
      title="from today"
      bar={
        <EntryBar
          line={line}
          links={
            <LinkRow>
              <LinkLabel label="cancel" onPress={() => router.back()} disabled={busy} />
              <LinkLabel label="all photos" onPress={openLibrary} disabled={busy} />
            </LinkRow>
          }
          primary={
            <Button
              size="pill"
              label={count === 0 ? 'add' : `add ${count}`}
              disabled={count === 0}
              busy={busy}
              onPress={() => void add(chosen, photos)}
            />
          }
        />
      }
    >
      {roll.kind === 'loading' ? (
        <Breathing>
          <Text variant="note" tone="soft">
            looking through today…
          </Text>
        </Breathing>
      ) : photos.length === 0 ? (
        <Text variant="body" tone="soft">
          no photos from today yet. take one with the camera, or look through all photos.
        </Text>
      ) : (
        <RollPicker
          photos={photos}
          chosen={chosen}
          tz={TZ}
          disabled={busy}
          onChoose={(id) => setChosen((list) => (list.includes(id) ? list : [...list, id]))}
          onPutBack={(id) => setChosen((list) => list.filter((x) => x !== id))}
        />
      )}
    </EntryPage>
  );
}
