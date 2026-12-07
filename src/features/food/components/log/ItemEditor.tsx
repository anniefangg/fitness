import { useState } from 'react';
import { type TextInputEndEditingEvent, View } from 'react-native';

import { Button, Text, TextField } from '@/components';
import { setGrams } from '@/features/food/domain/nutrition';
import type { DraftItem, Macros } from '@/features/food/domain/types';
import { useTheme } from '@/theme';

import { PortionChips } from './PortionChips';

type Props = {
  item: DraftItem;
  busy?: boolean;
  onScale: (factor: number) => void;
  onChange: (item: DraftItem) => void;
  onReestimate: (newName: string) => void;
  onDelete: () => void;
};

const num = (e: TextInputEndEditingEvent) => {
  const n = Number(e.nativeEvent.text.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
};

const str = (n: number | null) => (n == null ? '' : String(Math.round(n * 10) / 10));

/**
 * Expanded under a row. AI items: portion chips, grams, a name you can re-estimate, delete.
 * Manual items: the same fields plus the macros themselves.
 */
export function ItemEditor({ item, busy, onScale, onChange, onReestimate, onDelete }: Props) {
  const t = useTheme();
  const [name, setName] = useState(item.name);
  const manual = item.item_source === 'manual' && item.ai_original == null;
  const renamed = name.trim().length > 0 && name.trim() !== item.name;

  const field = (label: string, key: keyof Macros, unit: string) => (
    <View key={key} style={{ flex: 1, gap: t.space.xs }}>
      <Text variant="label" tone="faint">
        {label}
      </Text>
      <TextField
        key={`${key}-${item[key]}`}
        defaultValue={str(item[key])}
        keyboardType="decimal-pad"
        placeholder={unit}
        onEndEditing={(e) => {
          const n = num(e);
          if (n != null && n !== item[key]) onChange({ ...item, [key]: n });
        }}
      />
    </View>
  );

  return (
    <View style={{ gap: t.space.md, paddingTop: t.space.xs }}>
      {!manual ? <PortionChips scale={item.scale} onChange={onScale} /> : null}

      <View style={{ flexDirection: 'row', gap: t.space.sm, alignItems: 'flex-end' }}>
        <View style={{ flex: 2, gap: t.space.xs }}>
          <Text variant="label" tone="faint">
            name
          </Text>
          <TextField
            value={name}
            onChangeText={setName}
            autoCapitalize="none"
            returnKeyType="done"
            onEndEditing={() => {
              if (manual && renamed) onChange({ ...item, name: name.trim() });
            }}
          />
        </View>
        <View style={{ flex: 1, gap: t.space.xs }}>
          <Text variant="label" tone="faint">
            grams
          </Text>
          <TextField
            key={`grams-${item.grams}`}
            defaultValue={str(item.grams)}
            keyboardType="decimal-pad"
            placeholder="g"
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
        <View style={{ flexDirection: 'row', gap: t.space.sm }}>
          {field('kcal', 'kcal', 'kcal')}
          {field('protein', 'protein_g', 'g')}
          {field('carbs', 'carbs_g', 'g')}
          {field('fat', 'fat_g', 'g')}
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button label="remove" kind="quiet" onPress={onDelete} />
        {!manual && renamed ? (
          <Button
            label="re-estimate"
            kind="quiet"
            busy={busy}
            onPress={() => onReestimate(name.trim())}
          />
        ) : null}
      </View>
    </View>
  );
}
