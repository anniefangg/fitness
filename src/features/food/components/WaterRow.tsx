import { View } from 'react-native';

import { LinkLabel, LinkRow, Text } from '@/components';
import { useTheme } from '@/theme';

import { fmtWater, GLASS_ML } from '../domain/water';

type Props = {
  ml: number;
  /** Called with +GLASS_ML or -GLASS_ML. */
  onAdd: (deltaMl: number) => void;
};

/**
 * The day's water as one line: "water · 750 ml" with "a glass" to add one and "undo" to
 * take one back. A number and nothing else: no target, no bar, no reminder.
 */
export function WaterRow({ ml, onAdd }: Props) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        minHeight: t.size.row,
      }}
    >
      <Text variant="mono" tone="soft" accessibilityLabel={`water, ${fmtWater(ml)}`}>
        water
        <Text variant="mono" tone="faint">
          {' · '}
        </Text>
        {fmtWater(ml)}
      </Text>
      <LinkRow>
        {ml > 0 ? (
          <LinkLabel
            label="undo"
            accessibilityLabel="take back a glass of water"
            onPress={() => onAdd(-GLASS_ML)}
          />
        ) : null}
        <LinkLabel
          label="+ a glass"
          tone="ink"
          accessibilityLabel={`add a glass of water, ${GLASS_ML} millilitres`}
          onPress={() => onAdd(GLASS_ML)}
        />
      </LinkRow>
    </View>
  );
}
