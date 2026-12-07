import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Text } from '@/components';
import { GrowingPlant } from '@/plants';
import { useTheme } from '@/theme';

import type { PlantView } from './view';

export function PlantTile({ plant, footer }: { plant: PlantView; footer?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ width: 104, alignItems: 'center', gap: t.space.xs }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${plant.goal.title}, stage ${plant.stage} of 4`}
        onPress={() => router.push(`/goal/${plant.goal.id}`)}
        style={({ pressed }) => ({ alignItems: 'center', opacity: pressed ? 0.6 : 1 })}
      >
        <GrowingPlant area={plant.area} stage={plant.stage} composted={plant.composted} size={88} />
        <Text
          variant="mono"
          tone={plant.composted ? 'faint' : 'ink'}
          numberOfLines={2}
          style={{ textAlign: 'center', fontSize: 12, lineHeight: 16 }}
        >
          {plant.goal.title}
        </Text>
      </Pressable>
      {footer}
    </View>
  );
}
