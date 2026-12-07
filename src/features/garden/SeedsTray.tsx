import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { Card, Text } from '@/components';
import type { GoalRow } from '@/lib/db';
import { Seed } from '@/plants';
import { useTheme } from '@/theme';

export function SeedsTray({ seeds }: { seeds: GoalRow[] }) {
  const t = useTheme();
  if (!seeds.length) return null;
  return (
    <Card style={{ backgroundColor: t.color.paperSunken }}>
      <Text variant="label" tone="soft">
        seeds tray · ideas, not goals yet
      </Text>
      {seeds.map((s) => (
        <Pressable
          key={s.id}
          accessibilityRole="button"
          onPress={() => router.push(`/goal/${s.id}`)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.sm }}
        >
          <Seed size={22} />
          <Text variant="note" style={{ flex: 1 }}>
            {s.title}
          </Text>
        </Pressable>
      ))}
    </Card>
  );
}
