import { View } from 'react-native';

import { Text } from '@/components';
import { useTheme } from '@/theme';

import { PlantTile } from './PlantTile';
import type { BedView } from './view';

export function Bed({
  bed,
  renderFooter,
}: {
  bed: BedView;
  renderFooter?: (p: BedView['plants'][number]) => React.ReactNode;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: t.space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.sm }}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: t.color.area[bed.area.key],
          }}
        />
        <Text variant="label" tone="soft">
          {bed.area.name}
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: t.color.line }} />
      </View>
      {bed.plants.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.space.sm }}>
          {bed.plants.map((p) => (
            <PlantTile key={p.goal.id} plant={p} footer={renderFooter?.(p)} />
          ))}
        </View>
      ) : (
        <Text variant="note" tone="faint">
          Empty bed.
        </Text>
      )}
    </View>
  );
}
