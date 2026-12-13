import { router } from 'expo-router';
import { type ReactNode, useCallback, useEffect, useRef } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Rule, Text } from '@/components';
import { size, space, useTheme } from '@/theme';

type Row = { label: string; go: () => void };

/** The other ways to write a meal down. The camera is not here: it is the pill itself. */
const ROWS: Row[] = [
  {
    label: 'choose from library',
    go: () => router.push({ pathname: '/food/log', params: { mode: 'library' } }),
  },
  { label: 'log it again', go: () => router.push('/food/relog') },
  { label: 'describe it', go: () => router.push('/food/text') },
  { label: 'scan a barcode', go: () => router.push('/food/scan') },
  {
    label: 'photograph a label',
    go: () => router.push({ pathname: '/food/log', params: { mode: 'camera', hint: 'label' } }),
  },
];

/** How long the sheet's slide out is given before a chosen row is followed regardless. */
const DISMISS_MS = 350;

/** How far the dock sits above the tab bar. */
export const DOCK_LIFT = space.md;
/**
 * The dock's resting height, one line of links beside the pill: the page leaves at least
 * this much room at the foot of its scroll. A dock whose links wrap reports its real
 * height through `onHeight`.
 */
export const DOCK_HEIGHT = size.pillH + DOCK_LIFT;

type DockProps = {
  /** The page's quiet navigation: a `<LinkRow>` ("today · week"), or two stacked on Today. */
  links?: ReactNode;
  /** Today's one primary: the "+ log a meal" pill. Past days and the week have none. */
  primary?: ReactNode;
  /**
   * Draw a hairline along the dock's top edge. The page sets it only while its content
   * overflows the viewport, so a row scrolling under the dock is cut on a line, not
   * mid-glyph; a page that fits has no edge but the tab bar.
   */
  edge?: boolean;
  /** The dock's measured height, for the page's bottom padding when the links wrap. */
  onHeight?: (height: number) => void;
};

/**
 * The navigation dock at the foot of every journal page (today, a past day, the week):
 * links on the left, 16pt above the tab bar, and on today the log pill on the right.
 */
export function Dock({ links, primary, edge = false, onHeight }: DockProps) {
  const t = useTheme();
  return (
    <View
      pointerEvents="box-none"
      onLayout={onHeight ? (e) => onHeight(e.nativeEvent.layout.height) : undefined}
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
      {edge ? <Rule style={[styles.edge, { left: t.space.lg, right: t.space.lg }]} /> : null}
      <View style={styles.links}>{links ?? null}</View>
      {primary ?? null}
    </View>
  );
}

type LogButtonProps = {
  /** A long press: the other ways, in the sheet. */
  onLongPress: () => void;
};

/**
 * Today's one primary action: the pill (the same 52pt pill as every bottom bar's)
 * photographs the plate. A long press lifts the sheet with the other ways.
 */
export function LogButton({ onLongPress }: LogButtonProps) {
  return (
    <Button
      label="+ log a meal"
      size="pill"
      accessibilityHint="opens the camera. long press for other ways"
      onPress={() => router.push({ pathname: '/food/log', params: { mode: 'camera' } })}
      onLongPress={onLongPress}
    />
  );
}

type LogSheetProps = {
  open: boolean;
  onClose: () => void;
};

/**
 * The small sheet with the other ways to write a meal down: the library, recent &
 * favourites, a description, a barcode. Lifted by the pill's long press and by the
 * dock's "other ways".
 */
export function LogSheet({ open, onClose }: LogSheetProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  // The chosen row waits until the sheet has gone: navigating in the same tick freezes
  // Today under the new page with the sheet still up. `onDismiss` fires after the slide
  // out on iOS and web; the timer covers Android, where it does not fire.
  const pending = useRef<Row | null>(null);
  const pick = (row: Row) => {
    pending.current = row;
    onClose();
  };
  const followPending = useCallback(() => {
    const row = pending.current;
    if (!row) return;
    pending.current = null;
    row.go();
  }, []);
  useEffect(() => {
    if (open || !pending.current) return;
    const timer = setTimeout(followPending, DISMISS_MS);
    return () => clearTimeout(timer);
  }, [open, followPending]);

  return (
    <Modal
      visible={open}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      onDismiss={followPending}
    >
      <Pressable
        style={[styles.fill, { backgroundColor: t.color.ink, opacity: 0.25 }]}
        onPress={onClose}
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
        <Text variant="label" tone="soft" style={{ marginBottom: t.space.xs }}>
          other ways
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
  edge: { position: 'absolute', top: 0 },
  links: { flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
});
