import { View } from 'react-native';

import { Text } from '@/components';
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
