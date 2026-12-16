import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MotoText } from './MotoText';
import { colors, spacing } from '@/theme';

/** Big uppercase title at the top of a tab screen, e.g. "MY RIDES", "CHAT". */
export function TabScreenHeader({ title, children }: { title: string; children?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.head, { paddingTop: insets.top + spacing.md }]}>
      <MotoText variant="h1" style={styles.title}>
        {title}
      </MotoText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  head: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  title: { fontSize: 34 },
});
