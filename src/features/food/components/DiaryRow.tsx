import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Breathing, Text } from '@/components';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

import { fmtKcal } from '../format';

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
  // Each photo sits a little crooked, like a print laid on the page; the angle is fixed per photo.
  const tilt = `${((path.length + path.charCodeAt(path.length - 5)) % 7) - 3}deg`;
  const box = {
    ...slot,
    borderRadius: t.radius.sm,
    backgroundColor: t.color.paperSunken,
    transform: [{ rotate: tilt }],
  };
  if (!url) return <View style={box} />;
  return <Image source={{ uri: url }} style={box} accessibilityIgnoresInvertColors />;
}

/**
 * The row's thumb slot, decided per list, never per row: `'none'` when the list has no
 * photo at all (nothing is drawn, the title gets the width); `null` for a row without a
 * photo in a list that has some (the 44pt slot stays, so kcal lines up); a path to show it.
 */
export type ThumbSlot = 'none' | null | string;

type Props = {
  /** Serif body, two lines at most (`mealTitleShort`, with NBSPs so "+ 2 more" never orphans). */
  title: string;
  /**
   * The quiet mono-13 line under the title: the time on a day page ("8:10 am"), the day
   * label on re-log ("yesterday"); nothing for a favourite.
   */
  caption?: string;
  /** `null` draws an empty cell of the kcal column's width: a draft has no number yet. */
  kcal: number | null;
  thumb: ThumbSlot;
  onPress: () => void;
  onLongPress?: () => void;
  /** Sunken paper while a long press has armed the row. */
  armed?: boolean;
  /** Breathe while this row is being logged. */
  busy?: boolean;
  disabled?: boolean;
  /** Defaults to "title, caption, N kcal". */
  accessibilityLabel?: string;
  accessibilityHint?: string;
};

/**
 * The one diary row, shared by Today (meals and still-open drafts), past days and Re-log:
 * title over its caption (the widest thing on the page, ~218pt with a thumb), the kcal
 * right-aligned in a fixed `size.kcalColumn` (an empty cell for a draft), then the
 * per-list thumb slot. No time column: the time is the caption. The unit is never said
 * on the row, and not as a column header either: "446" beside a meal in a calorie journal
 * needs no caption. Dividers belong to the list.
 */
export function DiaryRow({
  title,
  caption,
  kcal,
  thumb,
  onPress,
  onLongPress,
  armed,
  busy,
  disabled,
  accessibilityLabel,
  accessibilityHint,
}: Props) {
  const t = useTheme();
  const label =
    accessibilityLabel ??
    [title, caption, kcal == null ? null : `${fmtKcal(kcal)} kcal`].filter(Boolean).join(', ');
  return (
    <Breathing active={!!busy}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: !!disabled, busy: !!busy }}
        disabled={disabled}
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [
          styles.row,
          {
            minHeight: t.size.row,
            gap: t.space.md,
            paddingVertical: t.space.sm,
            paddingHorizontal: armed ? t.space.sm : 0,
            marginHorizontal: armed ? -t.space.sm : 0,
            borderRadius: t.radius.sm,
            backgroundColor: armed ? t.color.paperSunken : 'transparent',
            opacity: pressed ? 0.6 : 1,
          },
        ]}
      >
        <View style={styles.fill}>
          <Text variant="body" numberOfLines={2}>
            {title}
          </Text>
          {caption ? (
            <Text variant="link" tone="soft" numberOfLines={1}>
              {caption}
            </Text>
          ) : null}
        </View>
        {kcal == null ? (
          <View style={{ width: t.size.kcalColumn }} />
        ) : (
          <Text variant="mono" tone="soft" style={[styles.kcal, { width: t.size.kcalColumn }]}>
            {fmtKcal(kcal)}
          </Text>
        )}
        {thumb === 'none' ? null : <Thumb path={thumb} />}
      </Pressable>
    </Breathing>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  fill: { flex: 1 },
  kcal: { textAlign: 'right', flexShrink: 0 },
});
