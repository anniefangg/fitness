/**
 * The results page: photo, the AI's question, meal type, the items, quick adds,
 * and a fixed confirm pill. Used to confirm a draft and to edit a saved meal.
 */
import { router } from 'expo-router';
import { type ReactNode, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Text } from '@/components';
import { formatTime } from '@/features/food/domain/day';
import {
  aiItemToDraft,
  newLocalId,
  oilQuickAdd,
  scaleItem,
  sumMacros,
} from '@/features/food/domain/nutrition';
import type { AiItem, DraftItem, MealType } from '@/features/food/domain/types';
import { type MealPatch, useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

import { ClarifyingNote } from './ClarifyingNote';
import { ItemEditor } from './ItemEditor';
import { ItemRow } from './ItemRow';
import { MealTypeChips } from './MealTypeChips';
import { PhotoStrip } from './PhotoStrip';
import { QuickAddChips } from './QuickAddChips';
import { TotalsLine } from './TotalsLine';

export type MealEditorProps = {
  mealId: string;
  initialItems: DraftItem[];
  /** Display URIs (local files or signed URLs). */
  photos: string[];
  /** Storage paths, needed to re-run the analysis with a hint. */
  photoPaths?: string[];
  mealType: MealType;
  eatenAt: string;
  clarifyingQuestion?: string | null;
  mode: 'confirm' | 'edit';
  onSave: (patch: MealPatch) => Promise<void>;
  onDiscard?: () => Promise<void>;
  /** Extra actions under the list (edit mode: favourite, delete). */
  footer?: ReactNode;
};

const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;

/** The estimate each item is scaled against: the AI's original, or the row as it arrived. */
const baseOf = (item: DraftItem): DraftItem => {
  const ai = item.ai_original;
  if (!ai) return { ...item, scale: 1 };
  return {
    ...item,
    name: ai.name,
    portion_desc: ai.portion_desc,
    grams: ai.grams,
    kcal: ai.kcal,
    protein_g: ai.protein_g,
    carbs_g: ai.carbs_g,
    fat_g: ai.fat_g,
    confidence: ai.confidence,
    scale: 1,
  };
};

const shiftTime = (iso: string, minutes: number) =>
  new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();

export function MealEditor(props: MealEditorProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const analyze = useFood((s) => s.analyze);

  const [items, setItems] = useState(props.initialItems);
  const [bases, setBases] = useState<Record<string, DraftItem>>(() =>
    Object.fromEntries(props.initialItems.map((i) => [i.local_id, baseOf(i)])),
  );
  const [mealType, setMealType] = useState(props.mealType);
  const [eatenAt, setEatenAt] = useState(props.eatenAt);
  const [question, setQuestion] = useState(props.clarifyingQuestion ?? null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totals = useMemo(() => sumMacros(items), [items]);
  const anyRough = items.some((i) => i.confidence === 'low');

  const replaceItem = (localId: string, next: DraftItem) =>
    setItems((list) => list.map((i) => (i.local_id === localId ? next : i)));

  const scale = (item: DraftItem, factor: number) => {
    const base = bases[item.local_id] ?? baseOf(item);
    replaceItem(item.local_id, { ...scaleItem(base, factor), name: item.name });
  };

  const reestimate = async (item: DraftItem, newName: string) => {
    setError(null);
    setBusyId(item.local_id);
    try {
      const res = await analyze({
        meal_id: props.mealId,
        text: newName,
        hint: `rename "${item.name}" to "${newName}", re-estimate only this item`,
      });
      const ai: AiItem | undefined = res.items[0];
      if (!ai) throw new Error("couldn't place that one. try another name?");
      const position = items.findIndex((i) => i.local_id === item.local_id);
      const fresh: DraftItem = {
        ...aiItemToDraft({ ...ai, name: newName }, position),
        local_id: item.local_id,
        ai_original: item.ai_original ?? ai,
      };
      setBases((b) => ({ ...b, [item.local_id]: { ...fresh, scale: 1 } }));
      replaceItem(item.local_id, fresh);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const answer = async (text: string) => {
    setError(null);
    setBusyId('question');
    try {
      const res = await analyze({
        meal_id: props.mealId,
        photo_paths: props.photoPaths,
        hint: text,
      });
      const fresh = res.items.map((ai, i) => aiItemToDraft(ai, i));
      // The answer refines the AI's reading; anything you added by hand stays.
      setItems((list) => [...fresh, ...list.filter((i) => i.item_source !== 'ai')]);
      setBases((b) => ({
        ...b,
        ...Object.fromEntries(fresh.map((i) => [i.local_id, baseOf(i)])),
      }));
      setQuestion(res.clarifying_question);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const add = (item: DraftItem) => {
    setItems((list) => [...list, item]);
    setBases((b) => ({ ...b, [item.local_id]: { ...item, scale: 1 } }));
  };

  const addBlank = () => {
    const blank: DraftItem = {
      local_id: newLocalId(),
      name: '',
      portion_desc: null,
      grams: null,
      kcal: 0,
      protein_g: 0,
      carbs_g: 0,
      fat_g: 0,
      confidence: null,
      item_source: 'manual',
      barcode: null,
      ai_original: null,
      scale: 1,
    };
    add(blank);
    setExpanded(blank.local_id);
  };

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      await props.onSave({
        eaten_at: eatenAt,
        meal_type: mealType,
        note: null,
        items: items.filter((i) => i.name.trim().length > 0),
      });
    } catch (e) {
      setError((e as Error).message);
      setSaving(false);
    }
  };

  const discard = async () => {
    setError(null);
    try {
      await props.onDiscard?.();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const bottomBar = t.space.xxl * 3;

  return (
    <View style={{ flex: 1, backgroundColor: t.color.paper }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingTop: insets.top + t.space.sm,
            paddingHorizontal: t.space.lg,
            paddingBottom: bottomBar + insets.bottom,
            gap: t.space.lg,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Button label="Back" kind="quiet" onPress={() => router.back()} />
          </View>

          <PhotoStrip uris={props.photos} />

          <ClarifyingNote question={question} busy={busyId === 'question'} onAnswer={answer} />

          <View style={{ gap: t.space.sm }}>
            {props.mode === 'edit' ? (
              <TimeRow eatenAt={eatenAt} onShift={(m) => setEatenAt((v) => shiftTime(v, m))} />
            ) : null}
            <MealTypeChips value={mealType} onChange={setMealType} />
          </View>

          <View>
            {items.map((item) => (
              <ItemRow
                key={item.local_id}
                item={item}
                expanded={expanded === item.local_id}
                onPress={() => setExpanded((e) => (e === item.local_id ? null : item.local_id))}
              >
                <ItemEditor
                  item={item}
                  busy={busyId === item.local_id}
                  onScale={(f) => scale(item, f)}
                  onChange={(next) => replaceItem(item.local_id, next)}
                  onReestimate={(n) => reestimate(item, n)}
                  onDelete={() => {
                    setItems((list) => list.filter((i) => i.local_id !== item.local_id));
                    setExpanded(null);
                  }}
                />
              </ItemRow>
            ))}
            {items.length === 0 ? (
              <Text variant="note" tone="soft">
                nothing written down yet. add what was on the plate.
              </Text>
            ) : null}
          </View>

          <QuickAddChips
            onQuickAdd={(q) => add(oilQuickAdd(q.kind, q.amount))}
            onAddItem={addBlank}
          />

          {error ? (
            <Text variant="note" tone="soft">
              {error}
            </Text>
          ) : null}

          {props.footer}

          {props.onDiscard ? (
            <Pressable
              accessibilityRole="button"
              onPress={discard}
              style={({ pressed }) => ({
                alignSelf: 'center',
                minHeight: 44,
                justifyContent: 'center',
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <Text variant="caption" tone="faint">
                discard
              </Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: t.space.lg,
          paddingTop: t.space.md,
          paddingBottom: insets.bottom + t.space.md,
          gap: t.space.sm,
          backgroundColor: t.color.paper,
          borderTopWidth: 1,
          borderTopColor: t.color.line,
        }}
      >
        <View
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}
        >
          <TotalsLine totals={totals} />
          {anyRough ? (
            <Text variant="caption" tone="faint">
              ~ rough guess
            </Text>
          ) : null}
        </View>
        <Button
          label={props.mode === 'confirm' ? 'log it' : 'save'}
          busy={saving}
          disabled={items.length === 0}
          onPress={save}
          style={{ minHeight: 56 }}
        />
      </View>
    </View>
  );
}

/** "eaten at 12:40" with hour and five-minute steppers. No picker dependency. */
function TimeRow({ eatenAt, onShift }: { eatenAt: string; onShift: (minutes: number) => void }) {
  const t = useTheme();
  const step = (label: string, minutes: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${minutes > 0 ? 'later' : 'earlier'} by ${Math.abs(minutes)} minutes`}
      onPress={() => onShift(minutes)}
      style={({ pressed }) => ({
        minWidth: 44,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: t.radius.pill,
        borderWidth: 1,
        borderColor: t.color.line,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Text variant="mono" tone="soft">
        {label}
      </Text>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.space.sm }}>
      <Text variant="caption" tone="soft" style={{ flex: 1 }}>
        eaten at <Text variant="mono">{formatTime(eatenAt, TZ)}</Text>
      </Text>
      {step('−1h', -60)}
      {step('−5', -5)}
      {step('+5', 5)}
      {step('+1h', 60)}
    </View>
  );
}
