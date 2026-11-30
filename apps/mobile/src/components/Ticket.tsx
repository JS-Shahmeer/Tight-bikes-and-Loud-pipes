import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius } from '@/theme';

/** Card styled like a paper ticket; pair with TicketPerforation for the tear line. */
export function TicketStub({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.stub, style]}>{children}</View>;
}

export function TicketPerforation() {
  return (
    <View style={styles.perfWrap}>
      <View style={[styles.notch, styles.notchLeft]} />
      <View style={styles.dashRow}>
        {Array.from({ length: 26 }).map((_, i) => (
          <View key={i} style={styles.dash} />
        ))}
      </View>
      <View style={[styles.notch, styles.notchRight]} />
    </View>
  );
}

const styles = StyleSheet.create({
  stub: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  perfWrap: { height: 22, justifyContent: 'center', marginVertical: 4 },
  dashRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 },
  dash: { width: 6, height: 2, backgroundColor: colors.borderStrong },
  notch: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  notchLeft: { left: -12 },
  notchRight: { right: -12 },
});
