import { useEffect, useState } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Text } from '@/components';
import { formatTime } from '@/features/food/domain/day';
import { mealKcal, mealTitle } from '@/features/food/domain/summary';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

import type { Meal } from '../domain/types';

export const formatKcal = (n: number) => Math.round(n).toLocaleString('en-GB');

const THUMB = 56;

/** Resolve a private photo path to a signed URL; null while loading or if it fails. */
function usePhotoUrl(path: string | undefined) {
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

/** Photo thumbnail, or a quiet serif monogram for meals that were typed or scanned. */
function Thumb({ path, title }: { path: string | undefined; title: string }) {
  const t = useTheme();
  const url = usePhotoUrl(path);
  const box = {
    width: THUMB,
    height: THUMB,
    borderRadius: t.radius.photo,
    backgroundColor: t.color.paperSunken,
    overflow: 'hidden' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  };
  if (url) return <Image source={{ uri: url }} style={box} accessibilityIgnoresInvertColors />;
  return (
    <View style={box}>
      {path ? null : (
        <Text variant="title" tone="soft">
          {title.trim().charAt(0).toUpperCase() || '·'}
        </Text>
      )}
    </View>
  );
}

type Props = { meal: Meal; tz: string; onPress: () => void };

/** One meal on the day's page: thumbnail, title, time, and its kcal in mono on the right. */
export function MealCard({ meal, tz, onPress }: Props) {
  const t = useTheme();
  const title = mealTitle(meal);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${formatTime(meal.eaten_at, tz)}, ${formatKcal(mealKcal(meal))} kcal`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: t.space.md,
        minHeight: THUMB,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Thumb path={meal.photo_paths[0]} title={title} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="body" numberOfLines={2}>
          {title}
        </Text>
        <Text variant="label" tone="faint" style={{ textTransform: 'lowercase' }}>
          {formatTime(meal.eaten_at, tz)}
        </Text>
      </View>
      <Text variant="mono" tone="soft" style={{ textAlign: 'right' }}>
        {formatKcal(mealKcal(meal))}
      </Text>
    </Pressable>
  );
}
