import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Breathing } from '@/components';
import { useTheme } from '@/theme';

type Props = {
  /** The meal has photos: breathe a 4:3 frame where the photo will be. */
  photo: boolean;
};

/**
 * What the editor looks like before its photos have resolved: the 4:3 frame and three
 * lines of sunken paper, breathing. Never blank paper, never a spinner. Padded the way
 * `MealEditor` pads, so nothing jumps when the real page arrives.
 */
export function EditorSkeleton({ photo }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const line = (width: `${number}%`) => (
    <View
      key={width}
      style={{
        width,
        height: t.space.md,
        borderRadius: t.radius.sm,
        backgroundColor: t.color.paperSunken,
      }}
    />
  );
  return (
    <View
      accessibilityLabel="loading"
      style={{
        flex: 1,
        backgroundColor: t.color.paper,
        paddingTop: insets.top + t.space.md,
        paddingHorizontal: t.space.lg,
      }}
    >
      <Breathing style={{ gap: t.space.lg }}>
        {photo ? (
          <View
            style={{
              width: '100%',
              aspectRatio: 4 / 3,
              borderRadius: t.radius.photo,
              backgroundColor: t.color.paperSunken,
            }}
          />
        ) : null}
        <View style={{ gap: t.space.md }}>{[line('40%'), line('100%'), line('70%')]}</View>
      </Breathing>
    </View>
  );
}
