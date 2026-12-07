import { Image, ScrollView, View } from 'react-native';

import { Chip } from '@/components';
import { useTheme } from '@/theme';

export const MAX_PHOTOS = 4;

type Props = {
  uris: string[];
  /** Camera mode: offers "+ photo" until the strip holds MAX_PHOTOS. */
  onAddPhoto?: () => void;
  busy?: boolean;
};

/** One photo fills the width at 4:3; two to four sit in a strip. The photo is the headline. */
export function PhotoStrip({ uris, onAddPhoto, busy }: Props) {
  const t = useTheme();
  if (uris.length === 0) return null;
  const canAdd = onAddPhoto != null && uris.length < MAX_PHOTOS;
  const addChip = canAdd ? <Chip label="+ photo" onPress={onAddPhoto} disabled={busy} /> : null;

  if (uris.length === 1) {
    return (
      <View style={{ gap: t.space.sm }}>
        <Image
          source={{ uri: uris[0] }}
          accessibilityIgnoresInvertColors
          style={{
            width: '100%',
            aspectRatio: 4 / 3,
            borderRadius: t.radius.photo,
            backgroundColor: t.color.paperSunken,
          }}
        />
        {addChip ? <View style={{ alignSelf: 'flex-end' }}>{addChip}</View> : null}
      </View>
    );
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: t.space.sm, alignItems: 'center' }}
    >
      {uris.map((uri, i) => (
        <Image
          key={`${uri}-${i}`}
          source={{ uri }}
          accessibilityIgnoresInvertColors
          style={{
            width: t.size.photoStripW,
            height: t.size.photoStripH,
            borderRadius: t.radius.photo,
            backgroundColor: t.color.paperSunken,
          }}
        />
      ))}
      {addChip}
    </ScrollView>
  );
}
