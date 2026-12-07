import { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '@/components';
import { useTheme } from '@/theme';

type Props = {
  /** The long lowercase date ("monday 7 december"). Omit for no eyebrow; never a module name. */
  eyebrow?: string;
  title: string;
  /** A quiet line under the header: the "logged · undo" confirmation. */
  notice?: ReactNode;
  /** The page's one bottom bar. */
  bar: ReactNode;
  scroll?: boolean;
  /** Lift the bar above the keyboard (pages with a text field). */
  keyboard?: boolean;
  children: ReactNode;
};

/**
 * An entry page: paper, a date eyebrow, a serif title, the body, and one bar
 * at the bottom edge. The tab bar is hidden on these routes by the layout, so
 * this bar is the only edge on screen.
 */
export function EntryPage({ eyebrow, title, notice, bar, scroll, keyboard, children }: Props) {
  const t = useTheme();
  const header = (
    <View style={{ gap: t.space.xs }}>
      {eyebrow ? (
        <Text variant="label" tone="soft" style={styles.lower}>
          {eyebrow}
        </Text>
      ) : null}
      <Text variant="display" accessibilityRole="header">
        {title}
      </Text>
    </View>
  );
  const inner = { padding: t.space.lg, gap: t.space.lg };
  const body = scroll ? (
    <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled">
      {header}
      {notice}
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.fill, inner]}>
      {header}
      {notice}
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
  lower: { textTransform: 'lowercase' },
});
