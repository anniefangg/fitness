import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@/theme';

import { Text } from './Text';
import { Voice } from './Voice';

type GlyphName = 'leaf' | 'bowl' | 'flower';

/** Which glyph each tab route draws. Routes not listed get no glyph, only a label. */
const GLYPHS: Record<string, GlyphName> = { index: 'leaf', food: 'bowl', days: 'flower' };

const GLYPH_SIZE = 20;
const GLYPH_STROKE = 1.5;

/**
 * Small line glyphs drawn by hand at one stroke weight, so no icon library is needed.
 * Both sit on the same baseline (y = 21 of 24) so they line up with the labels below.
 */
function Glyph({ name, color }: { name: GlyphName; color: string }) {
  const stroke = {
    stroke: color,
    strokeWidth: GLYPH_STROKE,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  } as const;
  return (
    <Svg width={GLYPH_SIZE} height={GLYPH_SIZE} viewBox="0 0 24 24">
      {name === 'leaf' ? (
        <>
          <Path
            d="M11 21A7 7 0 0 1 9.8 7.1C15.5 6 17 5.5 19 3c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"
            {...stroke}
          />
          <Path d="M3 21c0-3 1.9-5.4 5.1-6C10.5 14.5 13 13 14 12" {...stroke} />
        </>
      ) : name === 'flower' ? (
        <>
          <Path d="M12 21v-8" {...stroke} />
          <Path d="M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" {...stroke} />
          <Path d="M12 18c-2 0-3.5-1-4-2.5" {...stroke} />
        </>
      ) : (
        <>
          <Path d="M3.5 12.5h17a8.5 8.5 0 0 1-17 0Z" {...stroke} />
          <Path d="M9 21h6" {...stroke} />
          <Path d="M9.5 8.5c0-1 .8-1.4.8-2.4S9.5 4.8 9.5 3.8" {...stroke} />
          <Path d="M14 8.5c0-1 .8-1.4.8-2.4S14 4.8 14 3.8" {...stroke} />
        </>
      )}
    </Svg>
  );
}

const hidden = (style: unknown) =>
  (
    StyleSheet.flatten(style as Parameters<typeof StyleSheet.flatten>[0]) as
      { display?: string } | undefined
  )?.display === 'none';

/**
 * The journal's tab bar: paper, one hairline on top, lowercase mono labels.
 * Routes with `tabBarItemStyle: { display: 'none' }` are kept out of the bar; when the
 * focused route sets `tabBarStyle: { display: 'none' }` the bar steps aside entirely.
 * Tapping the tab you are already on goes back to the top of that section.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const t = useTheme();
  const focused = state.routes[state.index];
  const focusedOptions = focused ? descriptors[focused.key]?.options : undefined;
  if (focusedOptions && hidden(focusedOptions.tabBarStyle)) return null;

  const routes = state.routes.filter((r) => {
    const d = descriptors[r.key];
    return d !== undefined && !hidden(d.options.tabBarItemStyle);
  });

  return (
    <View
      role="tablist"
      style={{
        flexDirection: 'row',
        backgroundColor: t.color.paper,
        borderTopColor: t.color.line,
        borderTopWidth: StyleSheet.hairlineWidth,
        paddingBottom: insets.bottom,
        paddingHorizontal: t.space.lg,
      }}
    >
      {routes.map((route) => {
        const active = focused?.key === route.key;
        const { options } = descriptors[route.key];
        const label = (
          typeof options.title === 'string' ? options.title : route.name
        ).toLowerCase();
        const color = active ? t.color.ink : t.color.inkFaint;
        const glyph = GLYPHS[route.name];
        const onPress = () => {
          const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!e.defaultPrevented) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            role="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            onPress={onPress}
            onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
            style={({ pressed }) => [
              styles.tab,
              { minHeight: t.size.tabBar, gap: t.space.xs, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            {glyph ? <Glyph name={glyph} color={color} /> : null}
            <Voice labelCase="lower">
              <Text variant="label" style={{ color }}>
                {label}
              </Text>
            </Voice>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
