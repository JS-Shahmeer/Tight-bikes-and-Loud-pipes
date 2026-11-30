import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText } from './MotoText';
import { colors, radius, spacing } from '@/theme';

export type Segment<T extends string> = {
  value: T;
  label: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
};

type Props<T extends string> = {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
  testIDPrefix?: string;
};

/** Pill-style toggle, e.g. Phone / Email on the auth screens. */
export function SegmentedControl<T extends string>({ segments, value, onChange, style, testIDPrefix }: Props<T>) {
  return (
    <View style={[styles.segment, style]}>
      {segments.map((s) => {
        const active = s.value === value;
        const fg = active ? colors.onBrandPrimary : colors.info;
        return (
          <Pressable
            key={s.value}
            testID={testIDPrefix ? `${testIDPrefix}-${s.value}` : undefined}
            onPress={() => onChange(s.value)}
            style={[styles.seg, active && styles.segActive]}
          >
            {s.icon ? <MaterialCommunityIcons name={s.icon} size={16} color={fg} /> : null}
            <MotoText variant="h3" color={fg} style={styles.segLabel}>
              {s.label}
            </MotoText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 4,
    gap: 4,
  },
  seg: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.sm,
  },
  segActive: { backgroundColor: colors.brandPrimary },
  segLabel: { fontSize: 15, letterSpacing: 1.5 },
});
