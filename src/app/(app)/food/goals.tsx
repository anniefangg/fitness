import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, EntryBar, LinkLabel, LinkRow, Text } from '@/components';
import { GoalField } from '@/features/food/components/GoalField';
import { goToday } from '@/features/food/components/nav';
import { TodayHeader } from '@/features/food/components/TodayHeader';
import { deviceTimeZone } from '@/features/food/domain/day';
import type { Macros } from '@/features/food/domain/types';
import { fmtZoneCity, softError } from '@/features/food/format';
import { useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

const TZ = deviceTimeZone();

const FIELDS: { key: keyof Macros; label: string; unit: 'kcal' | 'g' }[] = [
  { key: 'kcal', label: 'energy', unit: 'kcal' },
  { key: 'protein_g', label: 'protein', unit: 'g' },
  { key: 'carbs_g', label: 'carbs', unit: 'g' },
  { key: 'fat_g', label: 'fat', unit: 'g' },
];

type Fields = Record<keyof Macros, string>;

const toText = (g: Macros): Fields => ({
  kcal: String(Math.round(g.kcal)),
  protein_g: String(Math.round(g.protein_g)),
  carbs_g: String(Math.round(g.carbs_g)),
  fat_g: String(Math.round(g.fat_g)),
});

const leave = () => {
  if (router.canGoBack()) router.back();
  else goToday();
};

/**
 * The targets. A flow screen: no eyebrow (targets aren't for a day), one EntryBar:
 * cancel · save. The fields breathe, disabled, until the store has the real targets (a
 * cold open would otherwise save the defaults over them); "save" is quiet until dirty.
 */
export default function FoodGoals() {
  const t = useTheme();
  const { goals, setGoals, loaded, load } = useFood();
  // What the user has typed; null until the first edit, so the fields show the loaded targets.
  const [edits, setEdits] = useState<Fields | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (!loaded) load().catch(() => {});
  }, [loaded, load]);

  const text = edits ?? toText(goals);
  const parsed: Macros = {
    kcal: Number(text.kcal) || 0,
    protein_g: Number(text.protein_g) || 0,
    carbs_g: Number(text.carbs_g) || 0,
    fat_g: Number(text.fat_g) || 0,
  };
  const changed = loaded && FIELDS.some((f) => parsed[f.key] !== Math.round(goals[f.key]));
  const valid = parsed.kcal > 0;

  const edit = (key: keyof Macros, v: string) =>
    setEdits((prev) => ({ ...(prev ?? toText(goals)), [key]: v }));

  const save = async () => {
    setBusy(true);
    setNote(null);
    try {
      await setGoals(parsed);
      leave();
    } catch (e) {
      setNote(softError((e as Error).message));
      setBusy(false);
    }
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: t.space.lg, gap: t.space.lg }}
          keyboardShouldPersistTaps="handled"
        >
          <TodayHeader title="targets" />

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
                disabled={!loaded}
                onChange={(v) => edit(f.key, v)}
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

        <EntryBar
          links={
            <LinkRow>
              <LinkLabel label="cancel" onPress={leave} disabled={busy} />
            </LinkRow>
          }
          primary={
            <Button
              label="save"
              size="pill"
              kind={changed ? 'primary' : 'quiet'}
              busy={busy}
              disabled={!loaded || !changed || !valid}
              onPress={save}
            />
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
