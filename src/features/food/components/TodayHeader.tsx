import { Pressable, View } from 'react-native';

import { LinkLabel, Text } from '@/components';
import { useTheme } from '@/theme';

type Link = { label: string; onPress: () => void };

type Props = {
  /** The one eyebrow on the page: when, never what. "monday 7 december", "1–7 december". */
  eyebrow: string;
  title: string;
  links?: Link[];
  /** A quiet door: long-pressing the title. */
  onLongPressTitle?: () => void;
};

/** The top of a food page: date, serif title, and at most a couple of quiet links. */
export function TodayHeader({ eyebrow, title, links = [], onLongPressTitle }: Props) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
      <View style={{ gap: t.space.xs, flexShrink: 1 }}>
        <Text variant="label" tone="soft">
          {eyebrow}
        </Text>
        <Pressable onLongPress={onLongPressTitle} delayLongPress={700} accessibilityRole="header">
          <Text variant="display">{title}</Text>
        </Pressable>
      </View>
      {links.length > 0 ? (
        <View style={{ flexDirection: 'row', gap: t.space.sm }}>
          {links.map((l) => (
            <LinkLabel key={l.label} label={l.label} onPress={l.onPress} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
