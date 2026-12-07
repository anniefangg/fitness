import { Children, cloneElement, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

type Props = { children: ReactNode };

/**
 * A row of adjacent LinkLabels ("finish · let it go", "week · targets"). The " ·" is
 * set inside the preceding label at word spacing (one dot rule), so the row reads as one
 * quiet phrase; hit areas touch horizontally and are 44pt tall. The row starts 4pt
 * left of its container so the first label's text sits on the page edge. The last link
 * has empty paper to its right, so it is at least 44 wide (`lastInRow`).
 */
export function LinkRow({ children }: Props) {
  const t = useTheme();
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.row, { marginLeft: -t.space.xs }]}>
      {items.map((child, i) =>
        isValidElement<{ trailingDot?: boolean; lastInRow?: boolean }>(child)
          ? cloneElement(
              child,
              i < items.length - 1 ? { trailingDot: true } : { lastInRow: true },
            )
          : child,
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
});
