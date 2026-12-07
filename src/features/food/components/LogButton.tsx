import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components';
import { useTheme } from '@/theme';

type Row = { label: string; go: () => void };

const ROWS: Row[] = [
  {
    label: 'take a photo',
    go: () => router.push({ pathname: '/food/log', params: { mode: 'camera' } }),
  },
  {
    label: 'choose from library',
    go: () => router.push({ pathname: '/food/log', params: { mode: 'library' } }),
  },
  { label: 'describe it', go: () => router.push('/food/text') },
  { label: 'scan a barcode', go: () => router.push('/food/scan') },
  { label: 'recent & favourites', go: () => router.push('/food/relog') },
];

export const LOG_BUTTON_HEIGHT = 56;

/**
 * The one primary action on the day's page, fixed at the bottom where a thumb rests.
 * Tapping it lifts a small sheet with the five ways to write a meal down.
 */
export function LogButton() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const pick = (row: Row) => {
    close();
    row.go();
  };

  return (
    <>
      <View pointerEvents="box-none" style={[styles.dock, { padding: t.space.lg }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="log a meal"
          onPress={() => setOpen(true)}
          style={({ pressed }) => ({
            height: LOG_BUTTON_HEIGHT,
            borderRadius: t.radius.pill,
            backgroundColor: t.color.accent,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <Text variant="label" style={{ color: t.color.accentInk, textTransform: 'lowercase' }}>
            + log a meal
          </Text>
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
        <Pressable style={styles.fill} onPress={close} accessibilityLabel="close" />
        <View
          style={{
            backgroundColor: t.color.paperRaised,
            borderTopLeftRadius: t.radius.lg,
            borderTopRightRadius: t.radius.lg,
            borderColor: t.color.line,
            borderWidth: StyleSheet.hairlineWidth,
            paddingHorizontal: t.space.lg,
            paddingTop: t.space.md,
            paddingBottom: Math.max(insets.bottom, t.space.lg) + t.space.sm,
          }}
        >
          <Text
            variant="label"
            tone="faint"
            style={{ textTransform: 'lowercase', marginBottom: t.space.xs }}
          >
            write it down
          </Text>
          {ROWS.map((row, i) => (
            <Pressable
              key={row.label}
              accessibilityRole="button"
              accessibilityLabel={row.label}
              onPress={() => pick(row)}
              style={({ pressed }) => ({
                minHeight: 52,
                justifyContent: 'center',
                borderTopWidth: i === 0 ? 0 : StyleSheet.hairlineWidth,
                borderTopColor: t.color.line,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Text variant="body" tone={i === ROWS.length - 1 ? 'soft' : 'ink'}>
                {row.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
