import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '@/components';
import { useTheme } from '@/theme';

type Props = { uri: string | null; phase: 'looking' | 'writing' };

const CAPTION = { looking: 'looking at your plate…', writing: 'writing it down…' } as const;

/** The photo, large and slowly breathing, with a one-line serif caption. */
export function AnalyzingState({ uri, phase }: Props) {
  const t = useTheme();
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    opacity.value = withRepeat(
      withTiming(0.55, { duration: 1900, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [opacity, reduceMotion]);

  const breathing = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: t.space.lg }}>
      <Animated.View style={breathing}>
        {uri ? (
          <Animated.Image
            source={{ uri }}
            accessibilityIgnoresInvertColors
            style={{
              width: '100%',
              aspectRatio: 4 / 3,
              borderRadius: t.radius.photo,
              backgroundColor: t.color.paperSunken,
            }}
          />
        ) : (
          <View
            style={{
              width: '100%',
              aspectRatio: 4 / 3,
              borderRadius: t.radius.photo,
              backgroundColor: t.color.paperSunken,
            }}
          />
        )}
      </Animated.View>
      <Text variant="note" tone="soft" style={{ textAlign: 'center' }}>
        {CAPTION[phase]}
      </Text>
    </View>
  );
}
