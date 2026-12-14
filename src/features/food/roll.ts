/**
 * Today's photos from the device's library, for the camera roll picker. Only ids, uris
 * and capture times are read; nothing leaves the device until a photo is chosen and added.
 */
import { Platform } from 'react-native';

import { demoRoll } from './demo/roll';
import { isDemo } from './demo/isDemo';
import { dayWindowMs, libraryTimeToIso, type RollPhoto } from './domain/roll';

/** The most photos one day's grid will hold. */
export const ROLL_LIMIT = 200;

export type RollResult =
  | { kind: 'ok'; photos: RollPhoto[] }
  /** The user said no to the library. */
  | { kind: 'denied' }
  /** No library to read here (the web build). */
  | { kind: 'unavailable' };

/**
 * Photos taken from local day `fromDay` to `toDay` inclusive, newest first. The picker asks
 * for one day (today) or for every day the journal has loaded.
 */
export const loadPhotos = async (
  fromDay: string,
  toDay: string,
  tz: string,
): Promise<RollResult> => {
  const start = dayWindowMs(fromDay, tz).start;
  const { start: lastStart, end } = dayWindowMs(toDay, tz);
  if (isDemo) return { kind: 'ok', photos: demoRoll(start, lastStart) };
  if (Platform.OS === 'web') return { kind: 'unavailable' };

  // Loaded on demand: a build without the native library module (an older Expo Go) then
  // falls back to the system picker instead of failing to open the app.
  let lib: typeof import('expo-media-library');
  try {
    lib = await import('expo-media-library');
  } catch {
    return { kind: 'unavailable' };
  }
  const { AssetField, MediaType, Query, requestPermissionsAsync } = lib;

  const perm = await requestPermissionsAsync(false, ['photo']);
  if (!perm.granted) return { kind: 'denied' };

  const assets = await new Query()
    .eq(AssetField.MEDIA_TYPE, MediaType.IMAGE)
    .gte(AssetField.CREATION_TIME, start)
    .lt(AssetField.CREATION_TIME, end)
    .orderBy({ key: AssetField.CREATION_TIME, ascending: false })
    .limit(ROLL_LIMIT)
    .exe();
  const infos = await Promise.all(assets.map((a) => a.getInfo().catch(() => null)));
  const photos: RollPhoto[] = [];
  for (const info of infos) {
    if (!info || info.creationTime == null) continue;
    photos.push({ id: info.id, uri: info.uri, takenAt: libraryTimeToIso(info.creationTime) });
  }
  return { kind: 'ok', photos };
};
