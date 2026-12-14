import { type ComponentRef, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { HAIRLINE_HEIGHT, Text, TextField } from '@/components';
import { fmtTimes, parseTimes } from '@/features/food/domain/nutrition';
import { useTheme } from '@/theme';

type Props = {
  /** How many of the meal were eaten; 1 unless the user says otherwise. */
  value: number;
  onChange: (times: number) => void;
  /** Called with the line's view when the field takes focus, to keep it above the keyboard. */
  onFieldFocus?: (node: ComponentRef<typeof View> | null) => void;
};

const QUICK = [1, 2, 3] as const;
const OTHER = 'other';

/**
 * `× 1 · 2 · 3 · other`: how many of the photographed meal were eaten, for three tacos
 * with one in the picture. The list stays written for one; the totals in the bar and what
 * is saved count them all. "other" opens a small field for any other number (1.5, 5).
 * It sits at 1 and asks nothing, so a meal eaten once is logged in the same taps as before.
 */
export function TimesLine({ value, onChange, onFieldFocus }: Props) {
  const t = useTheme();
  const line = useRef<ComponentRef<typeof View>>(null);
  const quick = QUICK.some((q) => q === value);
  const [open, setOpen] = useState(!quick);
  const [text, setText] = useState(quick ? '' : fmtTimes(value));
  const slop = (t.size.row - (t.type.mono.lineHeight + t.space.xs / 2 + HAIRLINE_HEIGHT)) / 2;
  const options = [...QUICK, OTHER] as const;

  const choose = (option: (typeof options)[number]) => {
    if (option === OTHER) {
      setOpen(true);
      return;
    }
    setOpen(false);
    setText('');
    onChange(option);
  };

  const type = (next: string) => {
    setText(next);
    // Half-typed or out of range counts as one until it reads as a number.
    onChange(parseTimes(next) ?? 1);
  };

  return (
    <View ref={line} style={{ gap: t.space.sm }}>
      <View style={styles.line} accessibilityRole="radiogroup" accessibilityLabel="how many">
        <Text
          variant="mono"
          tone="faint"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {'× '}
        </Text>
        {options.map((option, i) => {
          const chosen = option === OTHER ? open : !open && option === value;
          const label = String(option);
          return (
            <Pressable
              key={label}
              accessibilityRole="radio"
              accessibilityLabel={option === OTHER ? 'another number' : `${label} of this`}
              accessibilityState={{ checked: chosen }}
              hitSlop={{ top: slop, bottom: slop }}
              onPress={() => choose(option)}
              style={({ pressed }) => [styles.word, { opacity: pressed ? 0.6 : 1 }]}
            >
              <View>
                <Text variant="mono" tone={chosen ? 'ink' : 'soft'}>
                  {label}
                </Text>
                <View
                  style={{
                    height: HAIRLINE_HEIGHT,
                    marginTop: t.space.xs / 2,
                    backgroundColor: chosen ? t.color.ink : 'transparent',
                  }}
                />
              </View>
              {i < options.length - 1 ? (
                <Text
                  variant="mono"
                  tone="faint"
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  {' · '}
                </Text>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      {open ? (
        <TextField
          value={text}
          onChangeText={type}
          onFocus={() => onFieldFocus?.(line.current)}
          placeholder="how many"
          keyboardType="decimal-pad"
          returnKeyType="done"
          autoFocus
          accessibilityLabel="how many of this"
          // No browser focus ring on web: the field is the only thing open here.
          style={{
            alignSelf: 'flex-start',
            minWidth: t.size.trayW,
            outlineStyle: 'solid',
            outlineWidth: 0,
          }}
        />
      ) : null}
      {value !== 1 ? (
        <Text variant="caption" tone="soft">
          {`the list is for one. the totals count ${fmtTimes(value)}.`}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'flex-start' },
  word: { flexDirection: 'row', alignItems: 'flex-start' },
});
