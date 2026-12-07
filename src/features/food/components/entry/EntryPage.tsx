import { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '@/components';
import { useTheme } from '@/theme';

type Props = {
  title: string;
  /** The page's one bottom bar. */
  bar: ReactNode;
  scroll?: boolean;
  /** Lift the bar above the keyboard (pages with a text field). */
  keyboard?: boolean;
  children: ReactNode;
};

/**
 * An entry page: paper, a serif title, the body, and one bar at the bottom edge.
 * No eyebrow: these are sheets, not days, and the title is enough. The tab bar is
 * hidden on these routes by the layout, so this bar is the only edge on screen.
 */
export function EntryPage({ title, bar, scroll, keyboard, children }: Props) {
  const t = useTheme();
  const header = (
    <Text variant="display" accessibilityRole="header">
      {title}
    </Text>
  );
  const inner = { padding: t.space.lg, gap: t.space.lg };
  const body = scroll ? (
    <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled">
      {header}
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.fill, inner]}>
      {header}
      {children}
    </View>
  );
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.fill, { backgroundColor: t.color.paper }]}
    >
      {keyboard ? (
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {body}
          {bar}
        </KeyboardAvoidingView>
      ) : (
        <>
          {body}
          {bar}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
