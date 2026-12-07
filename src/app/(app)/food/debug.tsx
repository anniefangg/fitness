import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LinkLabel, LinkRow, Rule, Text } from '@/components';
import { Dock, DOCK_HEIGHT } from '@/features/food/components/LogButton';
import { goToday } from '@/features/food/components/nav';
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
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      <ScrollView
        contentContainerStyle={{
          padding: t.space.lg,
          gap: t.space.lg,
          paddingBottom: DOCK_HEIGHT + t.space.lg,
        }}
      >
        <TodayHeader eyebrow={fmtLongDate(today)} title="corrections" />
        <View>
          {rows.map(([k, v], i) => (
            <View key={k}>
              {i > 0 ? <Rule /> : null}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  minHeight: t.size.row,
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
      </ScrollView>
      <Dock
        links={
          <LinkRow>
            <LinkLabel label="today" onPress={goToday} />
          </LinkRow>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
