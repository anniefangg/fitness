import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Rule, Text } from '@/components';
import { useTheme } from '@/theme';

type Row = { label: string; go: () => void };

/** The fastest way (a favourite, one tap) sits with the camera, not last. */
const ROWS: Row[] = [
  {
    label: 'take a photo',
    go: () => router.push({ pathname: '/food/log', params: { mode: 'camera' } }),
  },
  {
    label: 'choose from library',
    go: () => router.push({ pathname: '/food/log', params: { mode: 'library' } }),
  },
  { label: 'recent & favourites', go: () => router.push('/food/relog') },
  { label: 'describe it', go: () => router.push('/food/text') },
  { label: 'scan a barcode', go: () => router.push('/food/scan') },
];

/** The compact pill's height; the page leaves room for it above the tab bar. */
export const LOG_BUTTON_HEIGHT = 48;
/** How far the pill sits above the tab bar. */
export const LOG_BUTTON_LIFT = 16;

/**
 * The one primary action on today's page: a compact pill, right-aligned, 16pt above the
 * tab bar. Tapping it lifts a small sheet with the five ways to write a meal down.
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
      <View
        pointerEvents="box-none"
        style={[styles.dock, { paddingHorizontal: t.space.lg, paddingBottom: LOG_BUTTON_LIFT }]}
      >
        <Button
          label="+ log a meal"
          size="compact"
          onPress={() => setOpen(true)}
          style={{ alignSelf: 'flex-end' }}
        />
      </View>

      <Modal visible={open} transparent animationType="slide" onRequestClose={close}>
        <Pressable
          style={[styles.fill, { backgroundColor: t.color.ink, opacity: 0.25 }]}
          onPress={close}
          accessibilityLabel="close"
        />
        <View
          style={{
            backgroundColor: t.color.paperRaised,
            borderTopLeftRadius: t.radius.lg,
            borderTopRightRadius: t.radius.lg,
            paddingHorizontal: t.space.lg,
            paddingTop: t.space.md,
            paddingBottom: Math.max(insets.bottom, t.space.lg) + t.space.sm,
          }}
        >
          <Text variant="label" tone="faint" style={{ marginBottom: t.space.xs }}>
            write it down
          </Text>
          {ROWS.map((row, i) => (
            <View key={row.label}>
              {i > 0 ? <Rule /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={row.label}
                onPress={() => pick(row)}
                style={({ pressed }) => ({
                  minHeight: 52,
                  justifyContent: 'center',
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <Text variant="body">{row.label}</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'flex-end' },
});
