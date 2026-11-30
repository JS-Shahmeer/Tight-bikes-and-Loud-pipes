import type { ReactNode } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { MotoText } from './MotoText';
import { colors, radius, spacing } from '@/theme';

type Props = {
  label?: string;
  active?: boolean;
  onPress?: () => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** Filter / option chip. Turns lime when active. */
export function Chip({ label, active, onPress, testID, style, children }: Props) {
  return (
    <Pressable testID={testID} onPress={onPress} style={[styles.chip, active && styles.active, style]}>
      {children ?? (
        <MotoText variant="h3" color={active ? colors.onBrandPrimary : colors.onSurface} style={styles.label}>
          {label}
        </MotoText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    flexShrink: 0,
  },
  active: { backgroundColor: colors.brandPrimary, borderColor: colors.brandHighlight },
  label: { fontSize: 13, letterSpacing: 0.5, textTransform: 'uppercase' },
});
