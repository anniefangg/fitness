import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

type Props = { children: ReactNode; scroll?: boolean };

export function Screen({ children, scroll = false }: Props) {
  const t = useTheme();
  const inner = { padding: t.space.lg, gap: t.space.lg };
  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: t.color.paper }]}>
      {scroll ? (
        <ScrollView contentContainerStyle={inner} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, inner]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
