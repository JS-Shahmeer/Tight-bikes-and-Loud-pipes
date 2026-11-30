import { useEffect } from 'react';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText } from './MotoText';
import { colors, fonts, glow, radius, spacing } from '@/theme';

type Variant = 'primary' | 'outline' | 'ghost';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  full?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** The main call-to-action. Primary buttons pulse with a lime glow like an idling engine. */
export function IgnitionButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  full = true,
  style,
  testID,
}: Props) {
  const pulse = useSharedValue(0);
  const press = useSharedValue(0);
  const isPrimary = variant === 'primary';

  useEffect(() => {
    if (isPrimary && !disabled) {
      pulse.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }), -1, true);
    }
  }, [isPrimary, disabled, pulse]);

  const animated = useAnimatedStyle(() => ({
    shadowRadius: interpolate(pulse.value, [0, 1], [8, 22]),
    shadowOpacity: interpolate(pulse.value, [0, 1], [0.35, 0.85]),
    transform: [{ scale: interpolate(press.value, [0, 1], [1, 0.955]) }],
  }));

  const fg = isPrimary ? colors.onBrandPrimary : colors.brandPrimary;

  return (
    <Animated.View style={[full && { alignSelf: 'stretch' }, isPrimary ? glow(colors.brandPrimary) : null, animated]}>
      <Pressable
        testID={testID}
        disabled={disabled || loading}
        onPress={() => {
          if (disabled || loading) return;
          press.value = withSequence(withTiming(1, { duration: 70 }), withTiming(0, { duration: 160 }));
          onPress?.();
        }}
        onPressIn={() => (press.value = withTiming(1, { duration: 60 }))}
        onPressOut={() => (press.value = withTiming(0, { duration: 160 }))}
        style={[
          styles.base,
          isPrimary && styles.primary,
          variant === 'outline' && styles.outline,
          variant === 'ghost' && styles.ghost,
          disabled && styles.disabled,
          style,
        ]}
      >
        {icon ? <MaterialCommunityIcons name={loading ? 'loading' : icon} size={20} color={fg} /> : null}
        <MotoText variant="h3" color={fg} style={styles.label}>
          {loading ? 'STARTING…' : label}
        </MotoText>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 58,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  primary: { backgroundColor: colors.brandPrimary, borderWidth: 2, borderColor: colors.brandHighlight },
  outline: { backgroundColor: colors.surfaceSecondary, borderWidth: 1.5, borderColor: colors.brandPrimary },
  ghost: { backgroundColor: 'transparent', height: 44 },
  disabled: { opacity: 0.4 },
  label: { fontFamily: fonts.displayBold, letterSpacing: 1.5 },
});
