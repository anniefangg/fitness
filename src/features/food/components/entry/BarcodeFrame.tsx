import { StyleSheet, View } from 'react-native';

import { STROKE, Text } from '@/components';
import { palettes, useTheme } from '@/theme';

type Props = { caption?: string };

/** The overlay sits on a live camera feed, so its colours never follow the scheme. */
export const OVERLAY = { scrim: palettes.light.ink, ink: palettes.light.paperRaised } as const;

/**
 * Overlay for the scanner: a rounded guide in the middle of the frame and a
 * quiet caption under it. Pointer events pass through to the camera.
 */
export function BarcodeFrame({ caption = 'point at the barcode' }: Props) {
  const t = useTheme();
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, styles.center, { gap: t.space.lg }]}
    >
      <View
        style={{
          width: '72%',
          aspectRatio: 1.6,
          borderRadius: t.radius.lg,
          borderWidth: STROKE * 2,
          borderColor: OVERLAY.ink,
          opacity: 0.4,
        }}
      />
      <Text variant="note" style={{ color: OVERLAY.ink }}>
        {caption}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
