import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, LinkLabel, Text } from '@/components';
import { GoalField } from '@/features/food/components/GoalField';
import { TodayHeader } from '@/features/food/components/TodayHeader';
import { deviceTimeZone } from '@/features/food/domain/day';
import type { Macros } from '@/features/food/domain/types';
import { fmtLongDate, fmtZoneCity } from '@/features/food/format';
import { useFood } from '@/features/food/store';
import { useToday } from '@/hooks/useToday';
import { useTheme } from '@/theme';

const TZ = deviceTimeZone();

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

const leave = () => {
  if (router.canGoBack()) router.back();
  else router.replace('/food');
};

/** The day's targets. Hides the tab bar and owns the one bottom bar: cancel, then save. */
export default function FoodGoals() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const today = useToday();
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
      leave();
    } catch (e) {
      setNote((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: t.color.paper }]}>
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: t.space.lg, gap: t.space.lg }}
          keyboardShouldPersistTaps="handled"
        >
          <TodayHeader eyebrow={fmtLongDate(today)} title="targets" />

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
            days turn over at midnight, {fmtZoneCity(TZ)} time
          </Text>

          {note ? (
            <Text variant="note" tone="soft">
              {note}
            </Text>
          ) : null}
        </ScrollView>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: t.space.lg,
            paddingTop: t.space.md,
            paddingBottom: Math.max(insets.bottom, t.space.md),
          }}
        >
          <LinkLabel label="cancel" onPress={leave} disabled={busy} />
          <Button
            label="save"
            size="pill"
            busy={busy}
            disabled={!changed || !valid}
            onPress={save}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
