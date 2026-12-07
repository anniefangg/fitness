import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Button, Screen, Text } from '@/components';
import { AmountSheet } from '@/features/checkin/AmountSheet';
import { CheckInButton } from '@/features/checkin/CheckInButton';
import { Bed } from '@/features/garden/Bed';
import { SeedsTray } from '@/features/garden/SeedsTray';
import { gardenView } from '@/features/garden/view';
import { useToday } from '@/hooks/useToday';
import type { GoalRow } from '@/lib/db';
import { supabase } from '@/lib/supabase';
import { useGarden } from '@/stores/garden';
import { useTheme } from '@/theme';

const longDate = (day: string) =>
  new Date(`${day}T12:00:00`)
    .toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    .toLowerCase();

export default function Garden() {
  const t = useTheme();
  const { areas, goals, checkins, loaded, error, load, checkIn } = useGarden();
  const today = useToday();
  const [amountFor, setAmountFor] = useState<GoalRow | null>(null);
  const [checkInError, setCheckInError] = useState<string | null>(null);

  const logCheckIn = async (goalId: string, value: number) => {
    setCheckInError(null);
    try {
      await checkIn(goalId, value);
    } catch (e) {
      setCheckInError((e as Error).message);
    }
  };

  useEffect(() => {
    if (!loaded) load();
  }, [loaded, load]);

  const view = useMemo(
    () => gardenView(areas, goals, checkins, today),
    [areas, goals, checkins, today],
  );
  const empty = goals.length === 0;

  return (
    <Screen scroll>
      <View style={{ gap: t.space.xs }}>
        <Text variant="label" tone="soft">
          {longDate(today)}
        </Text>
        <Text variant="display">Your garden</Text>
      </View>

      <Button label="+ Brain dump" onPress={() => router.push('/dump')} />

      {!loaded ? <ActivityIndicator color={t.color.inkSoft} /> : null}
      {error ? (
        <Text variant="mono" tone="danger">
          {error}
        </Text>
      ) : null}
      {loaded && empty ? (
        <Text variant="note" tone="soft">
          Nothing planted yet. Tell me what you’re working towards, and I’ll sort it into beds.
        </Text>
      ) : null}

      {checkInError ? (
        <Text variant="mono" tone="danger">
          {checkInError}
        </Text>
      ) : null}

      {view.beds.map((bed) => (
        <Bed
          key={bed.area.id}
          bed={bed}
          renderFooter={(p) => (
            <CheckInButton
              goal={p.goal}
              checkins={checkins}
              today={today}
              onCheckIn={(v) => logCheckIn(p.goal.id, v)}
              onAskAmount={() => setAmountFor(p.goal)}
            />
          )}
        />
      ))}

      <SeedsTray seeds={view.seeds} />

      <Button label="Sign out" kind="quiet" onPress={() => supabase.auth.signOut()} />

      <AmountSheet goal={amountFor} onClose={() => setAmountFor(null)} onSubmit={checkIn} />
    </Screen>
  );
}
