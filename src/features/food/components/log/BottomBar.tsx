import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, LinkLabel, Text } from '@/components';
import type { Macros } from '@/features/food/domain/types';
import { useTheme } from '@/theme';

import { TotalsLine } from './TotalsLine';

export const PRIMARY_MIN_WIDTH = 160;
export const PRIMARY_HEIGHT = 52;

type Props = {
  totals?: Macros;
  /** Any item is a low-confidence guess. */
  rough?: boolean;
  /** The quiet link on the left: "discard" or "cancel". */
  leave?: { label: string; onPress: () => void };
  primary: { label: string; onPress: () => void; busy?: boolean; disabled?: boolean };
  /** Anything to sit above the totals (an error line, say). */
  above?: ReactNode;
};

/**
 * The one bar at the foot of a flow screen: totals on a line, then the quiet leave link
 * on the left and the primary pill on the right, hugging its label.
 */
export function BottomBar({ totals, rough, leave, primary, above }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingHorizontal: t.space.lg,
        paddingTop: t.space.md,
        paddingBottom: insets.bottom + t.space.md,
        gap: t.space.md,
        backgroundColor: t.color.paper,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: t.color.line,
      }}
    >
      {above}
      {totals ? (
        <View style={styles.between}>
          <TotalsLine totals={totals} />
          {rough ? (
            <Text variant="caption" tone="faint">
              ~ rough guess
            </Text>
          ) : null}
        </View>
      ) : null}
      <View style={styles.between}>
        {leave ? <LinkLabel label={leave.label} tone="faint" onPress={leave.onPress} /> : <View />}
        <Button
          label={primary.label}
          // A disabled primary is an outlined pill with faint text, never a pale slab.
          kind={primary.disabled ? 'quiet' : 'primary'}
          busy={primary.busy}
          disabled={primary.disabled}
          onPress={primary.onPress}
          style={{
            minWidth: PRIMARY_MIN_WIDTH,
            minHeight: PRIMARY_HEIGHT,
            paddingHorizontal: t.space.xl,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
