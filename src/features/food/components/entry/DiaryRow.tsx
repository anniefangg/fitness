import { type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Breathing, Text } from '@/components';
import { fmtKcal } from '@/features/food/format';
import { useTheme } from '@/theme';

type Props = {
  /** Serif title, up to two lines. */
  title: string;
  /** Small italic line under the title: "yesterday", "wed 3 dec". */
  caption?: ReactNode;
  kcal: number;
  onPress: () => void;
  onLongPress?: () => void;
  accessibilityLabel: string;
  accessibilityHint?: string;
  /** Sunken paper while a long press has armed the row. */
  armed?: boolean;
  /** Breathe while this row is being logged. */
  busy?: boolean;
  disabled?: boolean;
};

export const ROW_MIN_HEIGHT = 52;

/**
 * A time-less diary row, like a meal on Today's page: serif title, caption,
 * bare kcal right-aligned in mono, a hairline under it. The unit is written
 * once per page in a caption, never on the row.
 */
export function DiaryRow({
  title,
  caption,
  kcal,
  onPress,
  onLongPress,
  accessibilityLabel,
  accessibilityHint,
  armed,
  busy,
  disabled,
}: Props) {
  const t = useTheme();
  return (
    <Breathing active={!!busy}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: !!disabled, busy: !!busy }}
        disabled={disabled}
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [
          styles.row,
          {
            gap: t.space.md,
            paddingVertical: t.space.sm + 2,
            paddingHorizontal: armed ? t.space.sm : 0,
            marginHorizontal: armed ? -t.space.sm : 0,
            borderRadius: t.radius.sm,
            backgroundColor: armed ? t.color.paperSunken : 'transparent',
            borderBottomColor: armed ? 'transparent' : t.color.line,
            opacity: pressed ? 0.6 : 1,
          },
        ]}
      >
        <View style={[styles.fill, { gap: t.space.xs / 2 }]}>
          <Text variant="body" numberOfLines={2}>
            {title}
          </Text>
          {caption ? (
            typeof caption === 'string' ? (
              <Text variant="caption" tone="soft">
                {caption}
              </Text>
            ) : (
              caption
            )
          ) : null}
        </View>
        <Text variant="mono" tone="soft" style={styles.kcal}>
          {fmtKcal(kcal)}
        </Text>
      </Pressable>
    </Breathing>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: ROW_MIN_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  fill: { flex: 1 },
  kcal: { textAlign: 'right' },
});
