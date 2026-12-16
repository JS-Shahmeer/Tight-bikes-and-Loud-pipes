import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CarbonBackground, IgnitionButton, MotoText } from '@/components';
import { homeFor, useAuth } from '@/providers/AuthProvider';
import { colors, glow, radius, spacing } from '@/theme';

/** Shown after sign-up ("You're plated") or after a password reset ("Key re-cut"). */
export default function Success() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { signIn, role } = useAuth();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const reset = mode === 'reset';
  const ring = useSharedValue(0);

  useEffect(() => {
    ring.value = withRepeat(withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [ring]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: 0.4 + ring.value * 0.4,
    transform: [{ scale: 1 + ring.value * 0.12 }],
  }));

  const modeLabel = role === 'rider' ? 'Rider' : 'Passenger';

  return (
    <CarbonBackground>
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.center}>
          <View style={styles.badgeWrap}>
            <Animated.View style={[styles.ring, glow(colors.brandPrimary, 30), ringStyle]} />
            <Animated.View entering={ZoomIn.duration(500)} style={styles.badge}>
              <View style={styles.badgeIcon}>
                <MaterialCommunityIcons
                  name={reset ? 'lock-check' : 'check-decagram'}
                  size={72}
                  color={colors.brandPrimary}
                />
              </View>
            </Animated.View>
          </View>
          <Animated.View entering={FadeInDown.delay(250).duration(500)} style={styles.textBlock}>
            <MotoText variant="label" color={colors.brandPrimary}>
              {reset ? 'Password reset' : `${modeLabel} mode ready`}
            </MotoText>
            <MotoText variant="hero" style={styles.title}>
              {reset ? 'Key\nRe-cut' : "You're\nPlated"}
            </MotoText>
            <MotoText variant="body" style={styles.sub}>
              {reset
                ? 'Fresh password locked in. Sign back in and hit the throttle.'
                : 'Your garage pass is live. Time to ride tight and let the pipes roar.'}
            </MotoText>
          </Animated.View>
        </View>
        <IgnitionButton
          testID="success-continue-button"
          label={reset ? 'Back to Sign In' : "Let's Ride"}
          icon={reset ? 'login-variant' : 'rocket-launch'}
          onPress={() => {
            if (reset) {
              router.replace('/(auth)/sign-in');
              return;
            }
            signIn();
            router.replace(homeFor(role));
          }}
        />
      </View>
    </CarbonBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  badgeWrap: { alignItems: 'center', justifyContent: 'center', marginBottom: spacing['2xl'] },
  ring: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.brandPrimary,
    backgroundColor: 'rgba(166,226,46,0.06)',
  },
  badge: {
    width: 140,
    height: 140,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  badgeIcon: { transform: [{ rotate: '-45deg' }] },
  textBlock: { alignItems: 'center' },
  title: { marginTop: spacing.md, textAlign: 'center', fontSize: 56, lineHeight: 52 },
  sub: { marginTop: spacing.lg, textAlign: 'center', maxWidth: '88%' },
});
