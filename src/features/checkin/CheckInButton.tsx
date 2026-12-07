import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform } from 'react-native';

import { Button } from '@/components';
import type { CheckinRow, GoalRow } from '@/lib/db';

type Props = {
  goal: GoalRow;
  checkins: CheckinRow[];
  today: string;
  onCheckIn: (value: number) => Promise<void>;
  onAskAmount: () => void;
  wide?: boolean;
};

const buzz = () => {
  if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
};

/** One tap: +1 for habits and projects, done for milestones, an amount for targets. */
export function CheckInButton({ goal, checkins, today, onCheckIn, onAskAmount, wide }: Props) {
  const [busy, setBusy] = useState(false);
  if (!goal.type || goal.status === 'seed' || goal.status === 'composted') return null;

  const mine = checkins.filter((c) => c.goal_id === goal.id);
  const style = wide ? undefined : { minHeight: 32, paddingHorizontal: 12 };

  const tap = async (value: number) => {
    buzz();
    setBusy(true);
    try {
      await onCheckIn(value);
    } finally {
      setBusy(false);
    }
  };

  switch (goal.type) {
    case 'target':
      return <Button label="+ Log" kind="quiet" onPress={onAskAmount} style={style} />;
    case 'milestone': {
      const done = mine.some((c) => c.value > 0);
      return (
        <Button
          label={done ? 'Done ✓' : 'Mark done'}
          kind="quiet"
          disabled={done}
          busy={busy}
          onPress={() => tap(1)}
          style={style}
        />
      );
    }
    case 'habit':
    case 'project': {
      const todayCount = mine.filter((c) => c.date === today).length;
      const label = goal.type === 'habit' ? 'Did it' : 'Worked on it';
      return (
        <Button
          label={todayCount ? `${label} ✓${todayCount > 1 ? ` ×${todayCount}` : ''}` : label}
          kind="quiet"
          busy={busy}
          onPress={() => tap(1)}
          style={style}
          accessibilityHint="Logs one check-in for today"
        />
      );
    }
  }
}
