import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, LinkLabel, Text } from '@/components';
import { useTheme } from '@/theme';

export type BarLink = { label: string; onPress: () => void; disabled?: boolean };

type Props = {
  /** The quiet link on the left ("cancel", "discard"). Omit it for none. */
  cancel?: BarLink;
  /** A second quiet link beside cancel ("edit first", "type it"). */
  secondary?: BarLink;
  /** The one primary pill on the right. Omit it when the page has no primary action yet. */
  primary?: BarLink;
  /** A line above the row: totals, a rough-guess note, a short error. */
  line?: ReactNode;
  /** Draw the hairline edge above the bar (off when the bar sits inside a sheet). */
  edge?: boolean;
  /** Pad for the home indicator. Off inside a sheet that already pads. */
  safe?: boolean;
};

export const PILL_HEIGHT = 52;
const PILL_MIN_WIDTH = 160;

/**
 * The single bottom bar every entry page owns: an optional line, then a row
 * with quiet lowercase links on the left and one primary pill on the right.
 * The pill hugs its label (+32pt each side), never fills the width.
 */
export function EntryBar({ cancel, secondary, primary, line, edge = true, safe = true }: Props) {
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
        line
      )}
      <View style={[styles.row, { gap: t.space.md }]}>
        <View style={[styles.links, { gap: t.space.sm }]}>
          {cancel ? <BarLinkLabel link={cancel} /> : null}
          {secondary ? <BarLinkLabel link={secondary} /> : null}
        </View>
        {primary ? (
          <Button
            label={primary.label}
            onPress={primary.onPress}
            disabled={primary.disabled}
            style={{
              minHeight: PILL_HEIGHT,
              minWidth: PILL_MIN_WIDTH,
              paddingHorizontal: t.space.xl,
            }}
          />
        ) : null}
      </View>
    </View>
  );
}

/** A bar link; faint while disabled (while something is saving). */
function BarLinkLabel({ link }: { link: BarLink }) {
  return (
    <LinkLabel
      label={link.label}
      onPress={link.onPress}
      disabled={link.disabled}
      style={link.disabled ? styles.off : undefined}
    />
  );
}

const styles = StyleSheet.create({
  off: { opacity: 0.4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: PILL_HEIGHT,
  },
  links: { flexDirection: 'row', alignItems: 'center', flexShrink: 1, marginLeft: -4 },
});
