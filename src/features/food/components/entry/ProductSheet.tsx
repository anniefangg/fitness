import { useState } from 'react';
import {
  InputAccessoryView,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Chip, ChipRow, EntryBar, LinkLabel, Text, TextField } from '@/components';
import { fromPer100g } from '@/features/food/domain/nutrition';
import type { BarcodeProduct, Macros } from '@/features/food/domain/types';
import { fmtKcal } from '@/features/food/format';
import { useTheme } from '@/theme';

import { type Logged, UndoLine } from './UndoLine';

const PORTIONS = ['50', '100', '150', '200'] as const;
/** The iOS decimal pad has no return key, so a "done" rides above it. */
const DONE_ACCESSORY = 'product-sheet-grams-done';

type Props = {
  product: BarcodeProduct;
  busy?: boolean;
  error?: string | null;
  /** The product was just logged; the bar shows "logged · undo" and a done pill. */
  logged?: Logged | null;
  undoing?: boolean;
  /** Log it straight to today. */
  onAdd: (grams: number, macros: Macros) => void;
  /** Open the editor with it instead. */
  onEditFirst: (grams: number, macros: Macros) => void;
  onUndo: () => void;
  onDone: () => void;
  onScanAgain: () => void;
};

const parseGrams = (text: string): number | null => {
  const n = Number(text.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/**
 * Bottom sheet for a scanned product: name, grams, live figures, and one bar:
 * "edit first" on the left, "add to today" on the right. Adding logs it at
 * once; the bar's line then reads "logged · undo" over a done pill. The sheet
 * rides above the keyboard, and every tap that settles the grams (a portion
 * chip, either bar action) puts the keyboard away, so the bar is never covered.
 */
export function ProductSheet({
  product,
  busy,
  error,
  logged,
  undoing,
  onAdd,
  onEditFirst,
  onUndo,
  onDone,
  onScanAgain,
}: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [gramsText, setGramsText] = useState(String(product.serving_g ?? 100));
  const grams = parseGrams(gramsText);
  const macros = grams === null ? null : fromPer100g(product.per100g, grams);
  const ready = grams !== null && macros !== null && !busy;
  const pick = (p: string) => {
    Keyboard.dismiss();
    setGramsText(p);
  };

  return (
    <KeyboardAvoidingView
      style={styles.sheet}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={{
          backgroundColor: t.color.paper,
          borderTopLeftRadius: t.radius.lg,
          borderTopRightRadius: t.radius.lg,
          paddingBottom: insets.bottom,
        }}
      >
        <View style={{ padding: t.space.lg, paddingBottom: 0, gap: t.space.lg }}>
          <View style={[styles.rowTop, { gap: t.space.md }]}>
            <View style={[styles.fill, { gap: t.space.xs / 2 }]}>
              <Text variant="title" numberOfLines={2}>
                {product.name}
              </Text>
              {product.brand ? (
                <Text variant="note" tone="soft">
                  {product.brand}
                </Text>
              ) : null}
            </View>
            <LinkLabel label="scan again" onPress={onScanAgain} disabled={busy} />
          </View>

          {logged ? null : (
            <>
              <View style={{ gap: t.space.sm }}>
                <Text variant="label" tone="soft">
                  how much
                </Text>
                <View style={[styles.rowCenter, { gap: t.space.sm }]}>
                  <TextField
                    value={gramsText}
                    onChangeText={setGramsText}
                    keyboardType="decimal-pad"
                    returnKeyType="done"
                    inputAccessoryViewID={Platform.OS === 'ios' ? DONE_ACCESSORY : undefined}
                    selectTextOnFocus
                    editable={!busy}
                    accessibilityLabel="grams"
                    style={{
                      width: t.space.xxl * 2,
                      fontFamily: t.type.mono.fontFamily,
                      textAlign: 'center',
                    }}
                  />
                  <Text variant="mono" tone="soft">
                    g
                  </Text>
                </View>
                <ChipRow>
                  {PORTIONS.map((p) => (
                    <Chip
                      key={p}
                      label={`${p} g`}
                      selected={gramsText === p}
                      onPress={() => pick(p)}
                    />
                  ))}
                </ChipRow>
              </View>

              <View style={[styles.rowCenter, { gap: t.space.md }]}>
                <Figure label="kcal" value={macros?.kcal} kcal />
                <Figure label="protein" value={macros?.protein_g} unit="g" />
                <Figure label="carbs" value={macros?.carbs_g} unit="g" />
                <Figure label="fat" value={macros?.fat_g} unit="g" />
              </View>
            </>
          )}
        </View>

        {logged ? (
          <EntryBar
            edge={false}
            safe={false}
            line={<UndoLine logged={logged} undoing={undoing} onUndo={onUndo} />}
            links={
              <LinkLabel
                label="scan another"
                onPress={onScanAgain}
                disabled={undoing}
                style={undoing ? styles.off : undefined}
              />
            }
            primary={<Button size="pill" label="done" onPress={onDone} disabled={undoing} />}
          />
        ) : (
          <EntryBar
            edge={false}
            safe={false}
            line={
              error ? (
                <Text variant="note" tone="soft">
                  {error}
                </Text>
              ) : busy ? (
                'writing it down…'
              ) : undefined
            }
            links={
              <LinkLabel
                label="edit first"
                disabled={!ready}
                style={ready ? undefined : styles.off}
                onPress={() => {
                  Keyboard.dismiss();
                  if (grams !== null && macros) onEditFirst(grams, macros);
                }}
              />
            }
            primary={
              <Button
                size="pill"
                label={error ? 'try again' : 'add to today'}
                kind={ready ? 'primary' : 'quiet'}
                disabled={!ready}
                onPress={() => {
                  Keyboard.dismiss();
                  if (grams !== null && macros) onAdd(grams, macros);
                }}
              />
            }
          />
        )}
      </View>
      {Platform.OS === 'ios' ? (
        <InputAccessoryView nativeID={DONE_ACCESSORY} backgroundColor={t.color.paper}>
          <View style={[styles.accessory, { paddingHorizontal: t.space.lg }]}>
            <LinkLabel label="done" tone="ink" onPress={() => Keyboard.dismiss()} />
          </View>
        </InputAccessoryView>
      ) : null}
    </KeyboardAvoidingView>
  );
}

function Figure({
  label,
  value,
  unit = '',
  kcal,
}: {
  label: string;
  value?: number;
  unit?: string;
  kcal?: boolean;
}) {
  const t = useTheme();
  const text =
    value === undefined
      ? '–'
      : kcal
        ? fmtKcal(value)
        : `${Math.round(value)}${unit ? ` ${unit}` : ''}`;
  return (
    <View style={{ flex: 1, gap: t.space.xs / 2 }}>
      <Text variant="mono">{text}</Text>
      <Text variant="label" tone="soft">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  accessory: { flexDirection: 'row', justifyContent: 'flex-end' },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start' },
  rowCenter: { flexDirection: 'row', alignItems: 'center' },
  fill: { flex: 1 },
  off: { opacity: 0.4 },
});
