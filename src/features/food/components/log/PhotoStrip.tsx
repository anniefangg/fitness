import { Image, ScrollView, View } from 'react-native';

import { useTheme } from '@/theme';

type Props = { uris: string[] };

/** One photo fills the width at 4:3; two to four sit in a strip. The photo is the headline. */
export function PhotoStrip({ uris }: Props) {
  const t = useTheme();
  if (uris.length === 0) return null;
  if (uris.length === 1) {
    return (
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
    );
  }
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: t.space.sm }}
    >
      {uris.map((uri, i) => (
        <View key={`${uri}-${i}`}>
          <Image
            source={{ uri }}
            accessibilityIgnoresInvertColors
            style={{
              width: 160,
              height: 120,
              borderRadius: t.radius.photo,
              backgroundColor: t.color.paperSunken,
            }}
          />
        </View>
      ))}
    </ScrollView>
  );
}
