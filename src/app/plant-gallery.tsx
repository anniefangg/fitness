import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { Screen, Text } from '@/components';
import { AREA_KEYS, type Stage } from '@/domain';
import { Bed } from '@/features/garden/Bed';
import { SeedsTray } from '@/features/garden/SeedsTray';
import { gardenView } from '@/features/garden/view';
import type { AreaRow, GoalRow } from '@/lib/db';
import { Plant, Seed } from '@/plants';

const areas: AreaRow[] = AREA_KEYS.map((key, i) => ({
  id: key,
  key,
  name: key[0].toUpperCase() + key.slice(1),
  sort: i,
}));
const goal = (id: string, area: string, patch: Partial<GoalRow> = {}): GoalRow => ({
  id,
  area_id: area,
  entry_id: null,
  type: 'target',
  title: id,
  metric: null,
  target_value: 500,
  unit: 'GBP',
  cadence: null,
  status: 'growing',
  composted_at: null,
  created_at: '',
  ...patch,
});
const sample = gardenView(
  areas,
  [
    goal('Spin 3x a week', 'body', { type: 'habit', cadence: { count: 3, period: 'week' } }),
    goal('Save £500 for Lisbon', 'travel'),
    goal('Pay off the credit card', 'money'),
    goal('Old running plan', 'body', { status: 'composted' }),
    goal('Learn Portuguese', '', { status: 'seed', area_id: null, type: null }),
  ],
  [
    {
      id: '1',
      goal_id: 'Save £500 for Lisbon',
      date: '2026-10-01',
      value: 300,
      source: 'manual',
      created_at: '',
    },
    {
      id: '2',
      goal_id: 'Spin 3x a week',
      date: '2026-10-01',
      value: 1,
      source: 'manual',
      created_at: '',
    },
    {
      id: '3',
      goal_id: 'Old running plan',
      date: '2026-10-01',
      value: 200,
      source: 'manual',
      created_at: '',
    },
  ],
  '2026-10-20',
);

/** Dev-only: every plant at every stage, plus a sample garden. Open /plant-gallery. */
export default function Gallery() {
  if (!__DEV__) return <Redirect href="/" />;
  return (
    <Screen scroll>
      <Text variant="display">Sample garden</Text>
      {sample.beds.map((bed) => (
        <Bed key={bed.area.id} bed={bed} />
      ))}
      <SeedsTray seeds={sample.seeds} />

      <Text variant="display">All stages</Text>
      {AREA_KEYS.map((a) => (
        <View key={a} style={{ gap: 4 }}>
          <Text variant="label">{a}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {([0, 1, 2, 3, 4] as Stage[]).map((s) => (
              <Plant key={s} area={a} stage={s} size={64} />
            ))}
            <Plant area={a} stage={3} size={64} composted />
          </View>
        </View>
      ))}
      <Seed />
    </Screen>
  );
}
