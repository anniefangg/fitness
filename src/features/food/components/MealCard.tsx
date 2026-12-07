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

/**
 * A 44pt photo thumbnail. Without a photo the slot stays, empty and invisible (no tile,
 * no letter), so the kcal column lines up on every row.
 */
export function Thumb({ path }: { path: string | undefined }) {
  const t = useTheme();
  const url = usePhotoUrl(path);
  const slot = { width: t.size.thumb, height: t.size.thumb };
  if (!path) return <View style={slot} />;
  const box = { ...slot, borderRadius: t.radius.sm, backgroundColor: t.color.paperSunken };
  if (!url) return <View style={box} />;
  return <Image source={{ uri: url }} style={box} accessibilityIgnoresInvertColors />;
}

type Props = { meal: Meal; tz: string; onPress: () => void };

/**
 * One meal as a diary line in four fixed columns: time (64) · title (flex, up to three
 * lines) · kcal (48, right-aligned) · the thumb slot (44, always reserved).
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
        minHeight: t.size.thumb,
        paddingVertical: t.space.sm,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text variant="mono" tone="faint" style={{ width: t.size.timeColumn, flexShrink: 0 }}>
        {time}
      </Text>
      <Text variant="body" numberOfLines={3} style={{ flex: 1 }}>
        {title}
      </Text>
      <Text
        variant="mono"
        tone="soft"
        style={{ width: t.size.kcalColumn, flexShrink: 0, textAlign: 'right' }}
      >
        {fmtKcal(mealKcal(meal))}
      </Text>
      <Thumb path={photo} />
    </Pressable>
  );
}
