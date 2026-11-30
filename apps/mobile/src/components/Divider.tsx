import { StyleSheet, View } from 'react-native';
import { MotoText } from './MotoText';
import { colors, spacing } from '@/theme';

/** Horizontal rule with a centred label, e.g. "OR ROLL IN WITH". */
export function LabeledDivider({ label }: { label: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.line} />
      <MotoText variant="label">{label}</MotoText>
      <View style={styles.line} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: spacing.xl },
  line: { flex: 1, height: 1, backgroundColor: colors.divider },
});
