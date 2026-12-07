import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

type Props = { children: ReactNode };

/**
 * A row of adjacent LinkLabels ("finish · let it go", "week · targets"): a faint " · "
 * between each pair and 16pt between the hit areas, so two links never read as one
 * phrase and a tap at the edge of one never lands on its neighbour.
 */
export function LinkRow({ children }: Props) {
  const t = useTheme();
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View style={[styles.row, { columnGap: t.space.md }]}>
      {items.map((child, i) => (
        <Fragment key={i}>
          {i > 0 ? (
            <Text
              variant="label"
              tone="faint"
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
            >
              ·
            </Text>
          ) : null}
          {child}
        </Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
});
