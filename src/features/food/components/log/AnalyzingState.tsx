import { useEffect, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Breathing, EntryBar, LinkLabel, Text } from '@/components';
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

/**
 * A whole page: the photo, large and slowly breathing, with a one-line serif caption,
 * and the module's one bar at the foot with a quiet "let it go" and no primary, so the
 * leaving link sits where it does on every other flow page, never centred mid-screen.
 */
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
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      <View style={[styles.fill, styles.center, { padding: t.space.lg, gap: t.space.lg }]}>
        <Breathing style={styles.wide}>
          {uri ? (
            <Image source={{ uri }} accessibilityIgnoresInvertColors style={frame} />
          ) : (
            <View style={frame} />
          )}
        </Breathing>
        <View style={[styles.center, { gap: t.space.xs }]}>
          <Text variant="note" tone="soft" style={styles.centerText}>
            {CAPTION[phase]}
          </Text>
          {slow ? (
            <Text variant="caption" tone="faint" style={styles.centerText}>
              taking a while…
            </Text>
          ) : null}
        </View>
      </View>
      {onCancel ? (
        <EntryBar
          line={cancel.armed ? 'tap again to let it go' : ' '}
          links={
            <LinkLabel
              label="let it go"
              tone={cancel.armed ? 'ink' : 'soft'}
              onPress={() => cancel.press(onCancel)}
            />
          }
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  wide: { width: '100%' },
  center: { alignItems: 'center', justifyContent: 'center' },
  centerText: { textAlign: 'center' },
});
