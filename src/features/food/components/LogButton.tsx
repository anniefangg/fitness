import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Rule, Text } from '@/components';
import { size, space, useTheme } from '@/theme';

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

/** How far the dock sits above the tab bar. */
export const DOCK_LIFT = space.md;
/** The dock's height: the page leaves this much room at the foot of its scroll. */
export const DOCK_HEIGHT = size.compactPillH + DOCK_LIFT;

type DockProps = {
  /** The page's quiet navigation, a `<LinkRow>` ("week · targets", "today · week"). */
  links?: ReactNode;
  /** Today's one primary: the compact "+ log a meal" pill. Past days and the week have none. */
  primary?: ReactNode;
};

/**
 * The navigation dock at the foot of every journal page (today, a past day, the week):
 * links on the left, 16pt above the tab bar, and on today the log pill on the right.
 * No hairline: the tab bar below it is the page's one edge.
 */
export function Dock({ links, primary }: DockProps) {
  const t = useTheme();
  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.dock,
        {
          paddingHorizontal: t.space.lg,
          paddingBottom: DOCK_LIFT,
          minHeight: DOCK_HEIGHT,
          gap: t.space.md,
          backgroundColor: t.color.paper,
        },
      ]}
    >
      <View style={[styles.links, { marginLeft: -t.space.xs }]}>{links ?? null}</View>
      {primary ?? null}
    </View>
  );
}

/**
 * Today's one primary action: a compact pill that lifts a small sheet with the five
 * ways to write a meal down.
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
      <Button label="+ log a meal" size="compact" onPress={() => setOpen(true)} />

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
            paddingTop: t.space.sm,
            paddingBottom: Math.max(insets.bottom, t.space.lg) + t.space.sm,
          }}
        >
          <View
            accessibilityElementsHidden
            style={{
              alignSelf: 'center',
              width: t.space.xl,
              height: t.space.xs,
              borderRadius: t.radius.pill,
              backgroundColor: t.color.line,
              marginBottom: t.space.sm,
            }}
          />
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
                  minHeight: t.size.sheetRow,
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
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  links: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
});
