import { router } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';

import { Rule, Screen, Text } from '@/components';
import { TodayHeader } from '@/features/food/components/TodayHeader';
import { correctionStats } from '@/features/food/domain/summary';
import { fmtKcal, fmtLongDate } from '@/features/food/format';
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
    ['mean kcal correction', fmtKcal(stats.meanAbsKcalCorrection)],
    ['n', fmtKcal(stats.n)],
    ['window', `${DAYS} days`],
  ];

  return (
    <Screen>
      <TodayHeader
        eyebrow={fmtLongDate(today)}
        title="corrections"
        links={[{ label: 'today', onPress: () => router.back() }]}
      />
      <View>
        {rows.map(([k, v], i) => (
          <View key={k}>
            {i > 0 ? <Rule /> : null}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                minHeight: 44,
              }}
            >
              <Text variant="mono" tone="soft">
                {k}
              </Text>
              <Text variant="mono">{v}</Text>
            </View>
          </View>
        ))}
      </View>
      <Text variant="caption" tone="faint" style={{ marginTop: t.space.sm }}>
        how often the AI’s guess was changed before it was logged
      </Text>
    </Screen>
  );
}
