import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Text } from '@/components';
import { formatTime } from '@/features/food/domain/day';
import { mealKcal, mealTitle } from '@/features/food/domain/summary';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

import type { Meal } from '../domain/types';
import { fmtKcal } from '../format';

/** @deprecated use `fmtKcal` from features/food/format. Kept so older call sites compile. */
export const formatKcal = fmtKcal;

/** The thumbnail is the touch size: 44pt square, the smallest thing a thumb can hit. */
export const THUMB = 44;
/** The leading time column: wide enough for "10:30 am" in mono on one line. */
export const TIME_COLUMN = 72;

/** Resolve a private photo path to a signed URL; null while loading or if it fails. */
export function usePhotoUrl(path: string | undefined) {
  const photoUrl = useFood((s) => s.photoUrl);
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!path) return;
    let live = true;
    photoUrl(path)
      .then((u) => {
        if (live) setUrl(u);
      })
      .catch(() => {
        if (live) setUrl(null);
      });
    return () => {
      live = false;
    };
  }, [path, photoUrl]);
  return path ? url : null;
}

/** A 44pt photo thumbnail. Nothing is drawn for meals without a photo: no tile, no letter. */
export function Thumb({ path }: { path: string | undefined }) {
  const t = useTheme();
  const url = usePhotoUrl(path);
  if (!path) return null;
  const box = {
    width: THUMB,
    height: THUMB,
    borderRadius: t.radius.sm,
    backgroundColor: t.color.paperSunken,
  };
  if (!url) return <View style={box} />;
  return <Image source={{ uri: url }} style={box} accessibilityIgnoresInvertColors />;
}

type Props = { meal: Meal; tz: string; onPress: () => void };

/**
 * One meal as a diary line: the time in the margin, the serif title, the kcal in mono,
 * and the photo at the far right if there was one.
 */
export function MealCard({ meal, tz, onPress }: Props) {
  const t = useTheme();
  const title = mealTitle(meal);
  const time = formatTime(meal.eaten_at, tz);
  const photo = meal.photo_paths[0];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${time}, ${fmtKcal(mealKcal(meal))} kcal`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: t.space.md,
        minHeight: THUMB,
        paddingVertical: t.space.sm,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text variant="mono" tone="faint" style={{ width: TIME_COLUMN, flexShrink: 0 }}>
        {time}
      </Text>
      <Text variant="body" numberOfLines={2} style={{ flex: 1 }}>
        {title}
      </Text>
      <Text variant="mono" tone="soft" style={{ textAlign: 'right' }}>
        {fmtKcal(mealKcal(meal))}
      </Text>
      {photo ? <Thumb path={photo} /> : null}
    </Pressable>
  );
}
