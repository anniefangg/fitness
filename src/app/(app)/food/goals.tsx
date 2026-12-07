import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, LinkLabel, Screen, Text } from '@/components';
import { GoalField } from '@/features/food/components/GoalField';
import type { Macros } from '@/features/food/domain/types';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

const FIELDS: { key: keyof Macros; label: string; unit: 'kcal' | 'g' }[] = [
  { key: 'kcal', label: 'energy', unit: 'kcal' },
  { key: 'protein_g', label: 'protein', unit: 'g' },
  { key: 'carbs_g', label: 'carbs', unit: 'g' },
  { key: 'fat_g', label: 'fat', unit: 'g' },
];

const toText = (g: Macros): Record<keyof Macros, string> => ({
  kcal: String(Math.round(g.kcal)),
  protein_g: String(Math.round(g.protein_g)),
  carbs_g: String(Math.round(g.carbs_g)),
  fat_g: String(Math.round(g.fat_g)),
});

export default function FoodGoals() {
  const t = useTheme();
  const { goals, setGoals } = useFood();
  const [text, setText] = useState(() => toText(goals));
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const parsed: Macros = {
    kcal: Number(text.kcal) || 0,
    protein_g: Number(text.protein_g) || 0,
    carbs_g: Number(text.carbs_g) || 0,
    fat_g: Number(text.fat_g) || 0,
  };
  const changed = FIELDS.some((f) => parsed[f.key] !== Math.round(goals[f.key]));
  const valid = parsed.kcal > 0;

  const save = async () => {
    setBusy(true);
    setNote(null);
    try {
      await setGoals(parsed);
      router.back();
    } catch (e) {
      setNote((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <View
        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}
      >
        <View style={{ gap: t.space.xs }}>
          <Text variant="label" tone="soft" style={{ textTransform: 'lowercase' }}>
            a day
          </Text>
          <Text variant="display">targets</Text>
        </View>
        <LinkLabel label="today" onPress={() => router.back()} />
      </View>

      <Text variant="note" tone="soft">
        these are yours to change whenever.
      </Text>

      <View style={{ gap: t.space.md }}>
        {FIELDS.map((f) => (
          <GoalField
            key={f.key}
            label={f.label}
            unit={f.unit}
            value={text[f.key]}
            onChange={(v) => setText((prev) => ({ ...prev, [f.key]: v }))}
          />
        ))}
      </View>

      <Text variant="caption" tone="faint">
        days begin and end in {TZ.replace(/_/g, ' ')}
      </Text>

      {note ? (
        <Text variant="note" tone="soft">
          {note}
        </Text>
      ) : null}

      <View style={{ flex: 1 }} />
      <Button
        label="save"
        busy={busy}
        disabled={!changed || !valid}
        onPress={save}
        style={{ minHeight: 56 }}
      />
    </Screen>
  );
}
