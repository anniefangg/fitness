import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Button, Card, Chips, ConfirmButton, Screen, Text, TextField } from '@/components';
import { AREA_KEYS, formatAmount, GOAL_TYPES, progressLabel } from '@/domain';
import { AmountSheet } from '@/features/checkin/AmountSheet';
import { CheckInButton } from '@/features/checkin/CheckInButton';
import { stageOf, toGrowthGoal } from '@/features/garden/view';
import { useToday } from '@/hooks/useToday';
import type { CheckinRow, GoalRow } from '@/lib/db';
import { GrowingPlant, Seed } from '@/plants';
import { useGarden } from '@/stores/garden';
import { useTheme } from '@/theme';

const shortDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

export default function GoalDetail() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { goals, areas, checkins, checkIn, deleteCheckin, updateGoal, syncStatus } = useGarden();
  const goal = goals.find((g) => g.id === id);
  const area = areas.find((a) => a.id === goal?.area_id);
  const history = useMemo(() => checkins.filter((c) => c.goal_id === id), [checkins, id]);
  const [amountOpen, setAmountOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = useToday();

  const run = async (fn: () => Promise<void>) => {
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (!goal) {
    return (
      <Screen>
        <Button label="Back" kind="quiet" onPress={() => router.back()} />
        <Text variant="note" tone="soft">
          This goal isn’t in your garden.
        </Text>
      </Screen>
    );
  }

  const stage = stageOf(goal, checkins, today);
  const growth = toGrowthGoal(goal);
  const composted = goal.status === 'composted';

  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Button label="Back" kind="quiet" onPress={() => router.back()} />
        {!editing && !composted ? (
          <Button label="Edit" kind="quiet" onPress={() => setEditing(true)} />
        ) : null}
      </View>

      <View style={{ alignItems: 'center', gap: t.space.sm }}>
        {goal.status === 'seed' ? (
          <Seed size={72} />
        ) : area ? (
          <GrowingPlant area={area.key} stage={stage} composted={composted} size={220} />
        ) : null}
        <Text variant="label" style={{ color: area ? t.color.area[area.key] : t.color.inkSoft }}>
          {goal.status === 'seed'
            ? 'seed · an idea, not a goal yet'
            : `${area?.name ?? ''} · ${goal.type} · ${composted ? 'composted' : `stage ${stage} of 4`}`}
        </Text>
      </View>

      {editing ? (
        <EditGoal
          goal={goal}
          onDone={() => setEditing(false)}
          onSave={(p) => run(() => updateGoal(goal.id, p))}
        />
      ) : (
        <View style={{ gap: t.space.xs }}>
          <Text variant="display">{goal.title}</Text>
          {growth ? (
            <Text variant="mono" tone="soft">
              {progressLabel({ ...growth, unit: goal.unit }, history, today)}
            </Text>
          ) : null}
        </View>
      )}

      {goal.status === 'seed' ? (
        <PlantSeed goal={goal} onPlant={(p) => run(() => updateGoal(goal.id, p))} />
      ) : null}

      {!composted && goal.status !== 'seed' ? (
        <CheckInButton
          goal={goal}
          checkins={checkins}
          today={today}
          wide
          onCheckIn={(v) => run(() => checkIn(goal.id, v))}
          onAskAmount={() => setAmountOpen(true)}
        />
      ) : null}

      {error ? (
        <Text variant="mono" tone="danger">
          {error}
        </Text>
      ) : null}

      {goal.status !== 'seed' ? (
        <View style={{ gap: t.space.sm }}>
          <Text variant="label" tone="soft">
            history
          </Text>
          {history.length === 0 ? (
            <Text variant="note" tone="faint">
              No check-ins yet.
            </Text>
          ) : (
            history.map((c) => (
              <HistoryRow
                key={c.id}
                checkin={c}
                goal={goal}
                onDelete={() => run(() => deleteCheckin(c.id))}
              />
            ))
          )}
        </View>
      ) : null}

      <View style={{ gap: t.space.sm, marginTop: t.space.lg }}>
        {composted ? (
          <>
            <Text variant="note" tone="soft">
              Composted{goal.composted_at ? ` on ${shortDate(goal.composted_at.slice(0, 10))}` : ''}
              . It stays here as soil; nothing is lost.
            </Text>
            <Button
              label="Replant"
              kind="quiet"
              onPress={() =>
                run(async () => {
                  await updateGoal(goal.id, { status: 'growing', composted_at: null });
                  await syncStatus(goal.id); // a finished target replants as bloomed
                })
              }
            />
          </>
        ) : (
          <ConfirmButton
            label="Compost this goal"
            confirmLabel="Tap again to compost"
            kind="quiet"
            onConfirm={() =>
              run(async () => {
                await updateGoal(goal.id, {
                  status: 'composted',
                  composted_at: new Date().toISOString(),
                });
                router.back();
              })
            }
          />
        )}
      </View>

      <AmountSheet
        goal={amountOpen ? goal : null}
        onClose={() => setAmountOpen(false)}
        onSubmit={checkIn}
      />
    </Screen>
  );
}

function HistoryRow({
  checkin,
  goal,
  onDelete,
}: {
  checkin: CheckinRow;
  goal: GoalRow;
  onDelete: () => void;
}) {
  const t = useTheme();
  const what =
    goal.type === 'target'
      ? formatAmount(checkin.value, goal.unit)
      : goal.type === 'milestone'
        ? 'done'
        : 'checked in';
  return (
    <Card
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: t.space.sm,
        paddingVertical: t.space.sm,
      }}
    >
      <Text variant="mono" tone="soft" style={{ width: 96 }}>
        {shortDate(checkin.date)}
      </Text>
      <Text variant="body" style={{ flex: 1 }}>
        {what}
      </Text>
      <ConfirmButton
        label="Remove"
        confirmLabel="Sure?"
        kind="quiet"
        onConfirm={onDelete}
        style={{ minHeight: 32 }}
      />
    </Card>
  );
}

function EditGoal({
  goal,
  onSave,
  onDone,
}: {
  goal: GoalRow;
  onSave: (p: Partial<GoalRow>) => Promise<void>;
  onDone: () => void;
}) {
  const t = useTheme();
  const [title, setTitle] = useState(goal.title);
  const [target, setTarget] = useState(goal.target_value ? String(goal.target_value) : '');
  const [unit, setUnit] = useState(goal.unit ?? '');
  const [perWeek, setPerWeek] = useState(goal.cadence ? String(goal.cadence.count) : '');

  const save = async () => {
    const patch: Partial<GoalRow> = { title: title.trim() };
    if (goal.type === 'target') {
      const n = Number(target);
      patch.target_value = n > 0 ? n : null;
      patch.unit = unit.trim() || null;
    }
    if (goal.type === 'habit') {
      const n = Math.round(Number(perWeek));
      patch.cadence = n >= 1 ? { count: Math.min(n, 14), period: 'week' } : null;
    }
    await onSave(patch);
    onDone();
  };

  return (
    <Card>
      <TextField value={title} onChangeText={setTitle} accessibilityLabel="Title" />
      {goal.type === 'target' ? (
        <View style={{ flexDirection: 'row', gap: t.space.sm }}>
          <TextField
            style={{ flex: 2 }}
            value={target}
            onChangeText={setTarget}
            keyboardType="decimal-pad"
            placeholder="target (optional)"
            accessibilityLabel="Target"
          />
          <TextField
            style={{ flex: 1 }}
            value={unit}
            onChangeText={setUnit}
            placeholder="unit"
            autoCapitalize="characters"
            accessibilityLabel="Unit"
          />
        </View>
      ) : null}
      {goal.type === 'habit' ? (
        <TextField
          value={perWeek}
          onChangeText={setPerWeek}
          keyboardType="number-pad"
          placeholder="times a week"
          accessibilityLabel="Times a week"
        />
      ) : null}
      <View style={{ flexDirection: 'row', gap: t.space.sm }}>
        <Button label="Save" onPress={save} disabled={!title.trim()} style={{ flex: 1 }} />
        <Button label="Cancel" kind="quiet" onPress={onDone} />
      </View>
    </Card>
  );
}

function PlantSeed({
  goal,
  onPlant,
}: {
  goal: GoalRow;
  onPlant: (p: Partial<GoalRow>) => Promise<void>;
}) {
  const t = useTheme();
  const areas = useGarden((s) => s.areas);
  const [areaKey, setAreaKey] = useState<(typeof AREA_KEYS)[number] | null>(
    areas.find((a) => a.id === goal.area_id)?.key ?? null,
  );
  const [type, setType] = useState<(typeof GOAL_TYPES)[number] | null>(null);
  const areaId = areas.find((a) => a.key === areaKey)?.id;

  return (
    <Card>
      <Text variant="label" tone="soft">
        plant this seed
      </Text>
      <Text variant="note" tone="soft">
        Which bed, and what kind of goal is it?
      </Text>
      <Chips options={AREA_KEYS} value={areaKey} onChange={setAreaKey} />
      <Chips options={GOAL_TYPES} value={type} onChange={setType} />
      <Button
        label="Plant it"
        disabled={!areaId || !type}
        onPress={() =>
          onPlant({
            status: 'growing',
            area_id: areaId!,
            type: type!,
            cadence: type === 'habit' ? { count: 1, period: 'week' } : null,
          })
        }
        style={{ marginTop: t.space.xs }}
      />
    </Card>
  );
}
