import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { LinkLabel, Screen, Text } from '@/components';
import { correctionStats } from '@/features/food/domain/summary';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

const DAYS = 30;

/** How often the AI's guesses get corrected. Plain mono, for Annie's eyes only. */
export default function FoodDebug() {
  const t = useTheme();
  const today = useToday();
  const meals = useFood((s) => s.meals);

  const stats = useMemo(() => {
    const since = new Date(`${today}T00:00:00`);
    since.setDate(since.getDate() - DAYS);
    const items = meals.flatMap((m) => m.items);
    return correctionStats(items, since.toISOString(), meals);
  }, [meals, today]);

  const rows: [string, string][] = [
    ['items edited', `${Math.round(stats.editedShare * 100)}%`],
    ['mean kcal correction', `${Math.round(stats.meanAbsKcalCorrection)}`],
    ['n', `${stats.n}`],
    ['window', `${DAYS} days`],
  ];

  return (
    <Screen>
      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}
      >
        <Text variant="label" tone="soft" style={{ textTransform: 'lowercase' }}>
          debug · corrections
        </Text>
        <LinkLabel label="today" onPress={() => router.back()} />
      </View>
      <View style={{ gap: t.space.sm }}>
        {rows.map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="mono" tone="soft">
              {k}
            </Text>
            <Text variant="mono">{v}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
