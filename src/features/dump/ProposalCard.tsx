import { useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chips, STROKE, Text, TextField } from '@/components';
import { AREA_KEYS, GOAL_TYPES } from '@/domain';
import type { ProposedGoal } from '@/lib/db';
import { useTheme } from '@/theme';

import { describeGoal } from './describe';

export type Decision = 'pending' | 'kept' | 'discarded';

type Props = {
  goal: ProposedGoal;
  decision: Decision;
  onChange: (goal: ProposedGoal) => void;
  onDecide: (decision: Decision) => void;
};

const toNumber = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function ProposalCard({ goal, decision, onChange, onDecide }: Props) {
  const t = useTheme();
  const [editing, setEditing] = useState(false);

  if (decision === 'discarded') {
    return (
      <Card style={{ opacity: 0.5, flexDirection: 'row', alignItems: 'center' }}>
        <Text variant="note" tone="faint" style={{ flex: 1, textDecorationLine: 'line-through' }}>
          {goal.title}
        </Text>
        <Button label="Undo" kind="quiet" onPress={() => onDecide('pending')} />
      </Card>
    );
  }

  return (
    <Card
      style={
        decision === 'kept'
          ? { borderColor: t.color.area[goal.area], borderWidth: STROKE * 2 }
          : { borderColor: 'transparent', borderWidth: STROKE * 2 }
      }
    >
      <Text variant="label" style={{ color: t.color.area[goal.area] }}>
        {goal.area} bed
      </Text>

      {editing ? (
        <View style={{ gap: t.space.sm }}>
          <TextField
            value={goal.title}
            onChangeText={(title) => onChange({ ...goal, title })}
            accessibilityLabel="Goal title"
          />
          <Chips
            options={AREA_KEYS}
            value={goal.area}
            onChange={(area) => onChange({ ...goal, area })}
          />
          <Chips
            options={GOAL_TYPES}
            value={goal.type}
            onChange={(type) =>
              onChange({
                ...goal,
                type,
                cadence: type === 'habit' ? (goal.cadence ?? { count: 1, period: 'week' }) : null,
                target_value: type === 'target' ? goal.target_value : null,
              })
            }
          />
          {goal.type === 'habit' ? (
            <TextField
              value={String(goal.cadence?.count ?? '')}
              onChangeText={(s) => {
                const n = toNumber(s);
                onChange({
                  ...goal,
                  cadence: n ? { count: Math.min(14, Math.round(n)), period: 'week' } : null,
                });
              }}
              keyboardType="number-pad"
              placeholder="times a week"
              accessibilityLabel="Times a week"
            />
          ) : null}
          {goal.type === 'target' ? (
            <View style={{ flexDirection: 'row', gap: t.space.sm }}>
              <TextField
                style={{ flex: 2 }}
                value={goal.target_value ? String(goal.target_value) : ''}
                onChangeText={(s) => onChange({ ...goal, target_value: toNumber(s) })}
                keyboardType="decimal-pad"
                placeholder="target (optional)"
                accessibilityLabel="Target amount"
              />
              <TextField
                style={{ flex: 1 }}
                value={goal.unit ?? ''}
                onChangeText={(unit) => onChange({ ...goal, unit: unit || null })}
                placeholder="unit"
                autoCapitalize="characters"
                accessibilityLabel="Unit"
              />
            </View>
          ) : null}
        </View>
      ) : (
        <>
          <Text variant="title">{goal.title}</Text>
          <Text variant="mono" tone="soft">
            {describeGoal(goal)}
          </Text>
        </>
      )}

      <View style={{ flexDirection: 'row', gap: t.space.sm, marginTop: t.space.xs }}>
        {decision === 'kept' ? (
          <Button
            label="Kept ✓"
            kind="quiet"
            onPress={() => onDecide('pending')}
            style={{ flex: 1 }}
          />
        ) : (
          <Button
            label="Keep"
            onPress={() => {
              setEditing(false);
              onDecide('kept');
            }}
            disabled={!goal.title.trim()}
            style={{ flex: 1 }}
          />
        )}
        <Button
          label={editing ? 'Done' : 'Edit'}
          kind="quiet"
          onPress={() => setEditing(!editing)}
        />
        <Button label="Discard" kind="quiet" onPress={() => onDecide('discarded')} />
      </View>
    </Card>
  );
}
