import { useRef, useState } from 'react';
import { StyleSheet, type TextInputEndEditingEvent, View } from 'react-native';

import { Breathing, LinkLabel, Text, TextField } from '@/components';
import { scaleItem, setGrams } from '@/features/food/domain/nutrition';
import type { DraftItem, Macros } from '@/features/food/domain/types';
import { useTheme } from '@/theme';

import { PortionChips } from './PortionChips';
import type { ViewNode } from './useScrollIntoView';

type Props = {
  item: DraftItem;
  busy?: boolean;
  onChange: (item: DraftItem) => void;
  onReestimate: (newName: string) => void;
  onDelete: () => void;
  /** A field took focus: the view around it, so the page can lift it above the keyboard. */
  onFieldFocus?: (node: ViewNode | null) => void;
};

const num = (e: TextInputEndEditingEvent) => {
  const n = Number(e.nativeEvent.text.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
};

const str = (n: number | null) => (n == null ? '' : String(Math.round(n * 10) / 10));

/**
 * Expanded under a row. The portion as the AI described it, then for estimated items
 * all five portions, grams, a name you can re-estimate, remove. Hand-written items:
 * the same fields plus the macros themselves.
 */
export function ItemEditor({ item, busy, onChange, onReestimate, onDelete, onFieldFocus }: Props) {
  const t = useTheme();
  const [name, setName] = useState(item.name);
  const manual = item.item_source === 'manual' && item.ai_original == null;
  const renamed = name.trim().length > 0 && name.trim() !== item.name;
  const nameRow = useRef<ViewNode>(null);
  const macroRow = useRef<ViewNode>(null);

  const field = (label: string, key: keyof Macros, unit: string) => (
    <View key={key} style={{ flex: 1, gap: t.space.xs }}>
      <Text variant="label" tone="soft">
        {label}
      </Text>
      <TextField
        key={`${key}-${item[key]}`}
        defaultValue={str(item[key])}
        keyboardType="decimal-pad"
        placeholder={unit}
        selectTextOnFocus
        onFocus={() => onFieldFocus?.(macroRow.current)}
        onEndEditing={(e) => {
          const n = num(e);
          if (n != null && n !== item[key]) onChange({ ...item, [key]: n });
        }}
      />
    </View>
  );

  return (
    <Breathing active={busy}>
      <View style={{ gap: t.space.md, paddingTop: t.space.xs }}>
        {item.portion_desc ? (
          <Text variant="caption" tone="soft">
            {item.portion_desc}
          </Text>
        ) : null}

        {!manual ? (
          <PortionChips scale={item.scale} onChange={(f) => onChange(scaleItem(item, f))} />
        ) : null}

        <View ref={nameRow} style={[styles.row, { gap: t.space.sm }]}>
          <View style={{ flex: 2, gap: t.space.xs }}>
            <Text variant="label" tone="soft">
              name
            </Text>
            <TextField
              value={name}
              onChangeText={setName}
              autoCapitalize="none"
              autoFocus={manual && item.name === ''}
              editable={!busy}
              returnKeyType="done"
              onFocus={() => onFieldFocus?.(nameRow.current)}
              onEndEditing={() => {
                if (manual && renamed) onChange({ ...item, name: name.trim() });
              }}
            />
          </View>
          <View style={{ flex: 1, gap: t.space.xs }}>
            <Text variant="label" tone="soft">
              grams
            </Text>
            <TextField
              key={`grams-${item.grams}`}
              defaultValue={str(item.grams)}
              keyboardType="decimal-pad"
              placeholder="g"
              selectTextOnFocus
              editable={!busy}
              onFocus={() => onFieldFocus?.(nameRow.current)}
              onEndEditing={(e) => {
                const n = num(e);
                if (n == null || n === item.grams) return;
                if (manual) onChange({ ...item, grams: n });
                else onChange(setGrams(item, n));
              }}
            />
          </View>
        </View>

        {manual ? (
          <View ref={macroRow} style={[styles.row, { gap: t.space.sm }]}>
            {field('kcal', 'kcal', 'kcal')}
            {field('protein', 'protein_g', 'g')}
            {field('carbs', 'carbs_g', 'g')}
            {field('fat', 'fat_g', 'g')}
          </View>
        ) : null}

        <View style={styles.between}>
          <LinkLabel label="remove" onPress={onDelete} />
          {!manual && renamed ? (
            <LinkLabel
              label={busy ? 'estimating…' : 're-estimate'}
              tone="ink"
              disabled={busy}
              onPress={() => onReestimate(name.trim())}
            />
          ) : null}
        </View>
      </View>
    </Breathing>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
