import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';

import { Breathing, LinkLabel, Text } from '@/components';
import { useTheme } from '@/theme';

import { useArmed } from './useArmed';

type Props = {
  uri: string | null;
  phase: 'looking' | 'writing';
  /** Lets the plate go: discard the draft and leave. Two taps, since the photo goes with it. */
  onCancel?: () => void;
};

const CAPTION = { looking: 'looking at your plate…', writing: 'writing it down…' } as const;
/** After this long the page admits it's slow, so the wait never feels like a hang. */
export const SLOW_AFTER_MS = 8000;

/** The photo, large and slowly breathing, with a one-line serif caption. */
export function AnalyzingState({ uri, phase, onCancel }: Props) {
  const t = useTheme();
  const [slow, setSlow] = useState(false);
  const cancel = useArmed();

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  const frame = {
    width: '100%' as const,
    aspectRatio: 4 / 3,
    borderRadius: t.radius.photo,
    backgroundColor: t.color.paperSunken,
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', gap: t.space.lg }}>
      <Breathing>
        {uri ? (
          <Image source={{ uri }} accessibilityIgnoresInvertColors style={frame} />
        ) : (
          <View style={frame} />
        )}
      </Breathing>
      <View style={{ alignItems: 'center', gap: t.space.xs }}>
        <Text variant="note" tone="soft" style={{ textAlign: 'center' }}>
          {CAPTION[phase]}
        </Text>
        {slow ? (
          <Text variant="caption" tone="faint" style={{ textAlign: 'center' }}>
            taking a while…
          </Text>
        ) : null}
        {onCancel ? (
          <LinkLabel
            label={cancel.armed ? 'tap again to let it go' : 'cancel'}
            tone={cancel.armed ? 'ink' : 'soft'}
            onPress={() => cancel.press(onCancel)}
          />
        ) : null}
      </View>
    </View>
  );
}
