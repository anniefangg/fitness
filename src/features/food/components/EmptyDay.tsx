import { View } from 'react-native';

import { Breathing, Text } from '@/components';
import { useTheme } from '@/theme';

/** The page before anything is written on it. One sentence, no prompt, no nudge. */
export function EmptyDay({ text = 'nothing written yet today.' }: { text?: string }) {
  const t = useTheme();
  return (
    <View style={{ paddingVertical: t.space.xl }}>
      <Text variant="note" tone="soft">
        {text}
      </Text>
    </View>
  );
}

/**
 * Two faint diary rows breathing while a list is fetched: a title line over a shorter
 * caption line, and a kcal block in its column. The same shape as a `DiaryRow`, so the
 * page does not jump when the rows arrive. Shared by Today and Re-log.
 */
export function LoadingRows() {
  const t = useTheme();
  const block = (w: number | `${number}%`, h: number = t.space.md) => ({
    width: w,
    height: h,
    borderRadius: t.radius.sm,
    backgroundColor: t.color.paperSunken,
  });
  return (
    <Breathing>
      <View accessibilityLabel="fetching the page" style={{ gap: t.space.lg }}>
        {[0, 1].map((i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.md }}>
            <View style={{ flex: 1, gap: t.space.sm }}>
              <View style={block(i === 0 ? '70%' : '55%')} />
              <View style={block(t.space.xxl, t.space.sm)} />
            </View>
            <View style={block(t.space.xl)} />
          </View>
        ))}
      </View>
    </Breathing>
  );
}
