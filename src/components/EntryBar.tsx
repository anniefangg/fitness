import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

import { Text } from './Text';

type Props = {
  /** A line above the row: totals, the undo or notice line, a short error. */
  line?: ReactNode | string;
  /** The quiet links on the left, usually a `<LinkRow>` of LinkLabels. */
  links?: ReactNode;
  /** The one primary pill on the right (a `<Button size="pill">`). */
  primary?: ReactNode;
  /** Draw the hairline edge above the bar (off when the bar sits inside a sheet). */
  edge?: boolean;
  /** Pad for the home indicator. Off inside a sheet that already pads. */
  safe?: boolean;
};

/**
 * The only bottom bar: a hairline on top, an optional `line` slot, quiet links on
 * the left and one pill on the right. The links never shrink or clip; if two links
 * and a pill don't fit at 375pt, the caller moves the second link into `line`.
 */
export function EntryBar({ line, links, primary, edge = true, safe = true }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingHorizontal: t.space.lg,
        paddingTop: t.space.md,
        paddingBottom: (safe ? insets.bottom : 0) + t.space.md,
        gap: t.space.sm,
        borderTopWidth: edge ? StyleSheet.hairlineWidth : 0,
        borderTopColor: t.color.line,
        backgroundColor: t.color.paper,
      }}
    >
      {typeof line === 'string' ? (
        <Text variant="caption" tone="soft">
          {line}
        </Text>
      ) : (
        (line ?? null)
      )}
      <View style={[styles.row, { gap: t.space.md, minHeight: t.size.pillH }]}>
        <View style={[styles.links, { marginLeft: -t.space.xs }]}>{links ?? null}</View>
        {primary ?? null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  links: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
});
