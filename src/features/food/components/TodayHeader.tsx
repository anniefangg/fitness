import { Pressable, View } from 'react-native';

import { Text } from '@/components';
import { useTheme } from '@/theme';

type Props = {
  /**
   * The one eyebrow on a page: when, never what. "monday 7 december" over today,
   * "1–7 december" over the week. Past days and flow screens have none.
   */
  eyebrow?: string;
  title: string;
  /** A quiet door: long-pressing the title. */
  onLongPressTitle?: () => void;
};

/**
 * The top of a food page: an optional date line and the serif title. Navigation lives in
 * the dock at the foot of the page, never up here.
 */
export function TodayHeader({ eyebrow, title, onLongPressTitle }: Props) {
  const t = useTheme();
  return (
    <View style={{ gap: t.space.xs }}>
      {eyebrow ? (
        <Text variant="label" tone="soft">
          {eyebrow}
        </Text>
      ) : null}
      <Pressable onLongPress={onLongPressTitle} delayLongPress={700} accessibilityRole="header">
        <Text variant="display">{title}</Text>
      </Pressable>
    </View>
  );
}
