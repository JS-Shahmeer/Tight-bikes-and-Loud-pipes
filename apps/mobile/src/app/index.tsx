import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { BrandCrest, CarbonBackground, MotoText } from '@/components';
import { homeFor, useAuth } from '@/providers/AuthProvider';
import { colors } from '@/theme';

/** Boot screen: crest, wordmark and a revving tachometer bar, then routes to onboarding or home. */
export default function Splash() {
  const router = useRouter();
  const { hydrated, isAuthed, role } = useAuth();
  const rev = useSharedValue(0);

  useEffect(() => {
    rev.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 260, easing: Easing.out(Easing.exp) }),
        withTiming(0.35, { duration: 500 }),
      ),
      -1,
      true,
    );
  }, [rev]);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => router.replace(isAuthed ? homeFor(role) : '/(auth)/onboarding'), 1600);
    return () => clearTimeout(t);
  }, [hydrated, isAuthed, role, router]);

  const tach = useAnimatedStyle(() => ({ width: `${20 + rev.value * 80}%`, opacity: 0.5 + rev.value * 0.5 }));

  return (
    <CarbonBackground>
      <View style={styles.center}>
        <Animated.View entering={FadeIn.duration(600)}>
          <BrandCrest size={220} />
        </Animated.View>
        <MotoText variant="h1" style={styles.title}>
          Tight Bikes
        </MotoText>
        <MotoText variant="h2" color={colors.brandPrimary} style={styles.sub}>
          & Loud Pipes
        </MotoText>
        <View style={styles.tachTrack}>
          <Animated.View style={[styles.tachFill, tach]} />
        </View>
        <MotoText variant="label" style={styles.boot}>
          Igniting engine…
        </MotoText>
      </View>
    </CarbonBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 8, letterSpacing: 3 },
  sub: { marginTop: -4, letterSpacing: 4 },
  tachTrack: {
    marginTop: 40,
    width: 220,
    height: 6,
    backgroundColor: colors.surfaceTertiary,
    borderRadius: 3,
    overflow: 'hidden',
  },
  tachFill: { height: '100%', backgroundColor: colors.brandPrimary },
  boot: { marginTop: 14, letterSpacing: 3 },
});
