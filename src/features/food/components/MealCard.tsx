import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Text } from '@/components';
import { formatTime } from '@/features/food/domain/day';
import { mealKcal, mealTitleShort } from '@/features/food/domain/summary';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

import type { Meal } from '../domain/types';
import { fmtKcal } from '../format';

/** @deprecated use `fmtKcal` from features/food/format. Kept so older call sites compile. */
export const formatKcal = fmtKcal;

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

type ThumbProps = {
  path: string | null | undefined;
  /**
   * Whether the list this row sits in has any photo. The slot is reserved per list, not
   * per row: in a list with photos a row without one keeps an empty, invisible 44pt slot
   * so the kcal column lines up; in a list with none, nothing is drawn at all.
   */
  hasPhotos?: boolean;
};

/** A 44pt photo thumbnail, or the empty slot that keeps its column (see `hasPhotos`). */
export function Thumb({ path, hasPhotos = true }: ThumbProps) {
  const t = useTheme();
  const url = usePhotoUrl(path ?? undefined);
  const slot = { width: t.size.thumb, height: t.size.thumb };
  if (!hasPhotos) return null;
  if (!path) return <View style={slot} />;
  const box = { ...slot, borderRadius: t.radius.sm, backgroundColor: t.color.paperSunken };
  if (!url) return <View style={box} />;
  return <Image source={{ uri: url }} style={box} accessibilityIgnoresInvertColors />;
}

type Props = {
  meal: Meal;
  tz: string;
  /** Any meal in this list has a photo (the page computes it once; see `Thumb`). */
  hasPhotos: boolean;
  onPress: () => void;
};

/**
 * One meal as a diary line: time (68) · title (flex, the short diary form, two lines at
 * most) · kcal (48, right-aligned) · the thumb slot (44, only in a list that has photos).
 */
export function MealCard({ meal, tz, hasPhotos, onPress }: Props) {
  const t = useTheme();
  const title = mealTitleShort(meal);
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
        minHeight: t.size.thumb,
        paddingVertical: t.space.sm,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text variant="mono" tone="faint" style={{ width: t.size.timeColumn, flexShrink: 0 }}>
        {time}
      </Text>
      <Text variant="body" numberOfLines={2} style={{ flex: 1 }}>
        {title}
      </Text>
      <Text
        variant="mono"
        tone="soft"
        style={{ width: t.size.kcalColumn, flexShrink: 0, textAlign: 'right' }}
      >
        {fmtKcal(mealKcal(meal))}
      </Text>
      <Thumb path={photo} hasPhotos={hasPhotos} />
    </Pressable>
  );
}
