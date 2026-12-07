import { useEffect, useRef } from 'react';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import type { AreaKey, Stage } from '@/domain';

import { Plant } from './Plant';

type Props = { area: AreaKey; stage: Stage; size?: number; composted?: boolean };

/** A Plant that gives a small spring from the soil whenever its stage goes up. */
export function GrowingPlant(props: Props) {
  const reduceMotion = useReducedMotion();
  const previous = useRef(props.stage);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (props.stage > previous.current && !reduceMotion) {
      scale.value = withSequence(
        withTiming(0.82, { duration: 90 }),
        withSpring(1, { damping: 7, stiffness: 160 }),
      );
    }
    previous.current = props.stage;
  }, [props.stage, reduceMotion, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    transformOrigin: 'bottom',
  }));

  return (
    <Animated.View style={style}>
      <Plant {...props} />
    </Animated.View>
  );
}
