import { View } from 'react-native';

import { useTheme } from '@/theme';

type Props = {
  /** 0–1. Anything above 1 simply fills the bar; the number beside it says the rest. */
  fill: number;
  color: string;
  height?: number;
};

/**
 * A thin "eaten vs target" bar. It never changes colour and never overflows:
 * past the target it is full, and that is all it says.
 */
export function Hairline({ fill, color, height = 2 }: Props) {
  const t = useTheme();
  const clamped = Math.max(0, Math.min(1, Number.isFinite(fill) ? fill : 0));
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        height,
        borderRadius: height,
        backgroundColor: t.color.paperSunken,
        overflow: 'hidden',
      }}
    >
      <View style={{ width: `${clamped * 100}%`, height, backgroundColor: color }} />
    </View>
  );
}
