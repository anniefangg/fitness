import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import { useTheme } from '@/theme';

type Props = {
  name: string;
  kcal: number;
  onPress: () => void;
  onRemove: () => void;
};

/**
 * A saved meal. Tap logs it again. A long press arms it; a second tap while
 * armed removes it (ConfirmButton's two-tap rule), and it disarms on its own.
 */
export function FavouriteRow({ name, kcal, onPress, onRemove }: Props) {
  const t = useTheme();
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), 4000);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={armed ? `tap again to remove ${name}` : `log ${name} again`}
      accessibilityHint="long press to remove"
      onPress={() => {
        if (armed) {
          setArmed(false);
          onRemove();
        } else onPress();
      }}
      onLongPress={() => setArmed(true)}
      style={({ pressed }) => [
        styles.row,
        {
          paddingVertical: t.space.sm + 2,
          paddingHorizontal: armed ? t.space.sm : 0,
          marginHorizontal: armed ? -t.space.sm : 0,
          borderRadius: t.radius.sm,
          backgroundColor: armed ? t.color.paperSunken : 'transparent',
          borderBottomColor: armed ? 'transparent' : t.color.line,
          opacity: pressed ? 0.6 : 1,
        },
      ]}
    >
      <View style={[styles.fill, { gap: t.space.xs / 2 }]}>
        <Text variant="body">{name}</Text>
        {armed ? (
          <Text variant="caption" tone="soft">
            tap again to remove it from favourites
          </Text>
        ) : null}
      </View>
      <Text variant="mono" tone="soft">
        {Math.round(kcal)} kcal
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  fill: { flex: 1 },
});
