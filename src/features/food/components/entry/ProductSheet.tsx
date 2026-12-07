import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Chips, Text, TextField } from '@/components';
import { fromPer100g } from '@/features/food/domain/nutrition';
import type { BarcodeProduct, Macros } from '@/features/food/domain/types';
import { useTheme } from '@/theme';

const PORTIONS = ['50', '100', '150', '200'] as const;
type Portion = (typeof PORTIONS)[number];

type Props = {
  product: BarcodeProduct;
  busy?: boolean;
  error?: string | null;
  onAdd: (grams: number, macros: Macros) => void;
  onScanAgain: () => void;
};

const parseGrams = (text: string): number | null => {
  const n = Number(text.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
};

/** Bottom sheet for a scanned product: name, a grams stepper and live macros. */
export function ProductSheet({ product, busy, error, onAdd, onScanAgain }: Props) {
  const t = useTheme();
  const [gramsText, setGramsText] = useState(String(product.serving_g ?? 100));
  const grams = parseGrams(gramsText);
  const macros = grams === null ? null : fromPer100g(product.per100g, grams);
  const chip = (PORTIONS as readonly string[]).includes(gramsText) ? (gramsText as Portion) : null;

  return (
    <View
      style={[
        styles.sheet,
        {
          backgroundColor: t.color.paper,
          borderTopLeftRadius: t.radius.lg,
          borderTopRightRadius: t.radius.lg,
          padding: t.space.lg,
          paddingBottom: t.space.xl,
          gap: t.space.lg,
        },
      ]}
    >
      <View style={{ gap: t.space.xs / 2 }}>
        <Text variant="title">{product.name}</Text>
        {product.brand ? (
          <Text variant="note" tone="soft">
            {product.brand}
          </Text>
        ) : null}
      </View>

      <View style={{ gap: t.space.sm }}>
        <Text variant="label" tone="soft">
          how much
        </Text>
        <View style={[styles.rowCenter, { gap: t.space.sm }]}>
          <TextField
            value={gramsText}
            onChangeText={setGramsText}
            keyboardType="decimal-pad"
            selectTextOnFocus
            accessibilityLabel="grams"
            style={{ width: 96, fontFamily: t.type.mono.fontFamily, textAlign: 'center' }}
          />
          <Text variant="mono" tone="soft">
            g
          </Text>
        </View>
        <Chips options={PORTIONS} value={chip} onChange={setGramsText} label={(v) => `${v} g`} />
      </View>

      <View style={[styles.rowCenter, { gap: t.space.md }]}>
        <Figure label="kcal" value={macros?.kcal} />
        <Figure label="protein" value={macros?.protein_g} unit="g" />
        <Figure label="carbs" value={macros?.carbs_g} unit="g" />
        <Figure label="fat" value={macros?.fat_g} unit="g" />
      </View>

      {error ? (
        <Text variant="note" tone="soft">
          {error}
        </Text>
      ) : null}

      <View style={{ gap: t.space.sm }}>
        <Button
          label="add to today"
          busy={busy}
          disabled={grams === null}
          onPress={() => {
            if (grams !== null && macros) onAdd(grams, macros);
          }}
        />
        <Button label="scan again" kind="quiet" onPress={onScanAgain} disabled={busy} />
      </View>
    </View>
  );
}

function Figure({ label, value, unit = '' }: { label: string; value?: number; unit?: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, gap: t.space.xs / 2 }}>
      <Text variant="mono">{value === undefined ? '–' : `${Math.round(value)}${unit}`}</Text>
      <Text variant="label" tone="faint">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  rowCenter: { flexDirection: 'row', alignItems: 'center' },
});
