/**
 * The results page: photo, "eaten at", meal type, the AI's question, the items,
 * quick adds, and one bottom bar. Used to confirm a draft and to edit a saved meal.
 */
import { type ReactNode, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EntryBar, LinkLabel, Text } from '@/components';
import { deviceTimeZone } from '@/features/food/domain/day';
import {
  aiItemToDraft,
  newLocalId,
  oilQuickAdd,
  scaleItem,
  sumMacros,
  timesItem,
} from '@/features/food/domain/nutrition';
import type { AiItem, AnalyzeResponse, DraftItem, MealType } from '@/features/food/domain/types';
import { softError } from '@/features/food/format';
import { type MealPatch, useFood } from '@/features/food/store';
import { useTheme } from '@/theme';

import { ClarifyingNote } from './ClarifyingNote';
import { ItemEditor } from './ItemEditor';
import { ItemRow } from './ItemRow';
import { MealTypeLine } from './MealTypeLine';
import { PhotoStrip } from './PhotoStrip';
import { QuickAddLine } from './QuickAddLine';
import { TimeLine } from './TimeLine';
import { TimesLine } from './TimesLine';
import { TotalsLine } from './TotalsLine';
import { useArmed } from './useArmed';
import { type ScrollNode, useScrollIntoView } from './useScrollIntoView';

export type MealEditorProps = {
  mealId: string;
  initialItems: DraftItem[];
  /** Display URIs (local files or signed URLs). */
  photos: string[];
  /** Storage paths, needed to re-run the analysis with a hint. */
  photoPaths?: string[];
  mealType: MealType;
  eatenAt: string;
  /** Zone the meal was eaten in; the device's when unknown. */
  eatenTz?: string;
  clarifyingQuestion?: string | null;
  mode: 'confirm' | 'edit';
  onSave: (patch: MealPatch) => Promise<void>;
  /** Confirm mode: the quiet "let it go" link (two taps: the draft and its photo go with it). */
  onDiscard?: () => Promise<void>;
  /** Edit mode: the quiet "cancel" link (two taps once something has changed). */
  onCancel?: () => void;
  /**
   * Camera mode: take another photo. The parent shoots, uploads it as the next index and
   * re-reads the plate with every path; null when the camera was dismissed.
   */
  onAddPhoto?: (paths: string[]) => Promise<AddedPhoto | null>;
  /** Extra links above the bottom bar (edit mode: favourite, delete). */
  footer?: ReactNode;
};

export type AddedPhoto = { uri: string; path: string; analysis: AnalyzeResponse };

const shiftTime = (iso: string, minutes: number) =>
  new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();

/** Items the AI or a barcode estimated have a base the portion pills can scale from. */
const scalable = (item: DraftItem) => item.item_source !== 'manual' || item.base != null;

export function MealEditor(props: MealEditorProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const analyze = useFood((s) => s.analyze);
  const [tz] = useState(() => props.eatenTz ?? deviceTimeZone());

  const [items, setItems] = useState(props.initialItems);
  const [photos, setPhotos] = useState(props.photos);
  const [photoPaths, setPhotoPaths] = useState(props.photoPaths ?? []);
  const [mealType, setMealType] = useState(props.mealType);
  const [eatenAt, setEatenAt] = useState(props.eatenAt);
  // How many of the meal were eaten. The list stays written for one; save multiplies.
  const [times, setTimes] = useState(1);
  const [question, setQuestion] = useState(props.clarifyingQuestion ?? null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const leave = useArmed();
  const scrollRef = useRef<ScrollNode>(null);
  const keyboard = useScrollIntoView(scrollRef);

  // Summed from the multiplied items, so the bar shows exactly what will be saved.
  const totals = useMemo(() => sumMacros(items.map((i) => timesItem(i, times))), [items, times]);
  const anyRough = items.some((i) => i.confidence === 'low');
  const nothingNamed = !items.some((i) => i.name.trim().length > 0);
  // Every change replaces the state it touches, so identity says whether anything moved.
  const dirty =
    items !== props.initialItems ||
    photos !== props.photos ||
    mealType !== props.mealType ||
    eatenAt !== props.eatenAt ||
    times !== 1;

  const replaceItem = (localId: string, next: DraftItem) =>
    setItems((list) => list.map((i) => (i.local_id === localId ? next : i)));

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
      if (!ai) throw new Error('couldn’t place that one. try another name?');
      const position = items.findIndex((i) => i.local_id === item.local_id);
      const fresh: DraftItem = {
        ...aiItemToDraft({ ...ai, name: newName }, position),
        local_id: item.local_id,
        ai_original: item.ai_original ?? ai,
      };
      replaceItem(item.local_id, fresh);
    } catch (e) {
      setError(softError((e as Error).message));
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
        photo_paths: photoPaths,
        hint: text,
      });
      const fresh = res.items.map((ai, i) => aiItemToDraft(ai, i));
      // The answer refines the AI's reading; anything you added by hand stays.
      setItems((list) => [...fresh, ...list.filter((i) => i.item_source !== 'ai')]);
      setQuestion(res.clarifying_question);
    } catch (e) {
      setError(softError((e as Error).message));
    } finally {
      setBusyId(null);
    }
  };

  const addPhoto = async () => {
    if (!props.onAddPhoto) return;
    setError(null);
    setBusyId('photo');
    try {
      const added = await props.onAddPhoto(photoPaths);
      if (!added) return;
      setPhotos((list) => [...list, added.uri]);
      setPhotoPaths((list) => [...list, added.path]);
      const fresh = added.analysis.items.map((ai, i) => aiItemToDraft(ai, i));
      // A second photo re-reads the whole plate; what you wrote by hand stays.
      setItems((list) => [...fresh, ...list.filter((i) => i.item_source !== 'ai')]);
      setQuestion(added.analysis.clarifying_question);
    } catch (e) {
      setError(softError((e as Error).message));
    } finally {
      setBusyId(null);
    }
  };

  const add = (item: DraftItem) => setItems((list) => [...list, item]);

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
        items: items.filter((i) => i.name.trim().length > 0).map((i) => timesItem(i, times)),
      });
    } catch (e) {
      setError(softError((e as Error).message));
      setSaving(false);
    }
  };

  const discard = async () => {
    setError(null);
    try {
      await props.onDiscard?.();
    } catch (e) {
      setError(softError((e as Error).message));
    }
  };

  const confirm = props.mode === 'confirm';
  // The bar's quiet link, in the module's two names: "let it go" leaves and loses the
  // draft (always two taps: the photo goes with it); "cancel" leaves with nothing lost,
  // so it arms only once something has changed and is a plain back otherwise.
  const { onCancel } = props;
  const leaveLink = confirm
    ? props.onDiscard
      ? { label: 'let it go', onPress: () => leave.press(() => void discard()) }
      : null
    : onCancel
      ? { label: 'cancel', onPress: dirty ? () => leave.press(onCancel) : onCancel }
      : null;
  // "tap again to …" doesn't fit beside the pill at 375pt, so it goes in the bar's line.
  const armedNote = confirm ? 'tap again to let it go' : 'tap again to leave without saving';
  // The caption line is always drawn (blank when there is nothing to say), so arming
  // never changes the bar's height and the pill never moves between the two taps.
  const caption = leave.armed ? armedNote : anyRough ? 'some of this is a guess' : ' ';
  const canSave = !nothingNamed && (confirm || dirty);

  return (
    <View style={{ flex: 1, overflow: 'hidden', backgroundColor: t.color.paper }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          onScroll={keyboard.onScroll}
          scrollEventThrottle={32}
          contentContainerStyle={{
            paddingTop: insets.top + t.space.md,
            paddingHorizontal: t.space.lg,
            paddingBottom: t.space.xl,
            gap: t.space.lg,
          }}
        >
          <PhotoStrip
            uris={photos}
            onAddPhoto={props.onAddPhoto ? addPhoto : undefined}
            busy={busyId === 'photo'}
          />

          <View style={{ gap: t.space.md }}>
            <TimeLine
              eatenAt={eatenAt}
              tz={tz}
              onShift={(m) => setEatenAt((v) => shiftTime(v, m))}
            />
            <MealTypeLine value={mealType} onChange={setMealType} />
            <TimesLine value={times} onChange={setTimes} onFieldFocus={keyboard.onFocus} />
          </View>

          <ClarifyingNote question={question} busy={busyId === 'question'} onAnswer={answer} />

          <View>
            {items.map((item) => (
              <ItemRow
                key={item.local_id}
                item={item}
                expanded={expanded === item.local_id}
                onPress={() => setExpanded((e) => (e === item.local_id ? null : item.local_id))}
                onScale={
                  scalable(item) ? (f) => replaceItem(item.local_id, scaleItem(item, f)) : undefined
                }
              >
                <ItemEditor
                  item={item}
                  busy={busyId === item.local_id}
                  onChange={(next) => replaceItem(item.local_id, next)}
                  onReestimate={(n) => reestimate(item, n)}
                  onFieldFocus={keyboard.onFocus}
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

          <QuickAddLine
            onQuickAdd={(q) => add(oilQuickAdd(q.kind, q.amount))}
            onAddItem={addBlank}
          />

          {props.footer}
        </ScrollView>

        <EntryBar
          line={
            <View style={{ gap: t.space.xs / 2 }}>
              {error ? (
                <Text variant="note" tone="soft">
                  {error}
                </Text>
              ) : null}
              <TotalsLine totals={totals} />
              <Text
                variant="caption"
                tone="soft"
                accessibilityElementsHidden={caption === ' '}
                style={{ minHeight: t.type.caption.lineHeight }}
              >
                {caption}
              </Text>
            </View>
          }
          links={
            leaveLink ? (
              <LinkLabel
                label={leaveLink.label}
                tone={leave.armed ? 'ink' : 'soft'}
                disabled={saving}
                onPress={leaveLink.onPress}
              />
            ) : undefined
          }
          primary={
            <Button
              size="pill"
              label={confirm ? 'log it' : 'save'}
              // A disabled primary is an outlined pill with faint text, never a pale slab.
              // Confirm mode is always filled (there is always something to log); edit
              // mode fills only once something has changed, the rule Targets' save follows.
              kind={canSave ? 'primary' : 'quiet'}
              busy={saving}
              disabled={!canSave}
              onPress={() => void save()}
            />
          }
        />
      </KeyboardAvoidingView>
    </View>
  );
}
