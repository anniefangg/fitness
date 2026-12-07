import { type ReactNode, useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

type Props = {
  children: ReactNode;
  /** Pause the breath (the element then sits at full opacity). */
  active?: boolean;
  style?: StyleProp<ViewStyle>;
};

const PERIOD_MS = 1900;
const LOW = 0.55;

/**
 * The journal's only loading treatment: whatever is loading breathes slowly between
 * full and half opacity. Never a spinner. Honours reduced motion by holding still.
 */
export function Breathing({ children, active = true, style }: Props) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion || !active) {
      opacity.value = withTiming(1, { duration: 200 });
      return;
    }
    opacity.value = withRepeat(
      withTiming(LOW, { duration: PERIOD_MS, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [active, opacity, reduceMotion]);

  const breathing = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View style={[breathing, style]}>{children}</Animated.View>;
}
