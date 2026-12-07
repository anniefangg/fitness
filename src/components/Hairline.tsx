import { StyleSheet, View, type ViewProps } from 'react-native';

import { useTheme } from '@/theme';

type Props = {
  /** 0–1. Anything above 1 simply fills the bar; the number beside it says the rest. */
  fill: number;
  color: string;
};

/** The one weight every "eaten vs target" hairline has. */
export const HAIRLINE_HEIGHT = 2;

/**
 * A thin "eaten vs target" bar on a `line` track (quiet but visible: paperSunken
 * was 1.1:1). It never changes colour and never overflows: past the target it is
 * full, and that is all it says.
 */
export function Hairline({ fill, color }: Props) {
  const t = useTheme();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(fill) ? fill : 0));
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        height: HAIRLINE_HEIGHT,
        borderRadius: HAIRLINE_HEIGHT,
        backgroundColor: t.color.line,
        overflow: 'hidden',
      }}
    >
      <View
        style={{ width: `${clamped * 100}%`, height: HAIRLINE_HEIGHT, backgroundColor: color }}
      />
    </View>
  );
}

/** A divider between rows: the platform hairline, in the `line` colour, nothing else. */
export function Rule({ style, ...rest }: ViewProps) {
  const t = useTheme();
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ height: StyleSheet.hairlineWidth, backgroundColor: t.color.line }, style]}
      {...rest}
    />
  );
}
