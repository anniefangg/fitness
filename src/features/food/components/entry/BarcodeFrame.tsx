import { StyleSheet, View } from 'react-native';

import { Text } from '@/components';
import { useTheme } from '@/theme';

type Props = { caption?: string };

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
          borderWidth: 2,
          borderColor: t.color.paperRaised,
          opacity: 0.4,
        }}
      />
      <Text variant="note" style={{ color: t.color.paperRaised }}>
        {caption}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
