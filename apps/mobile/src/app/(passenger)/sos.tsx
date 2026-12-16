import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText } from '@/components';
import { colors, glow, radius, spacing } from '@/theme';

/** Emergency modal. Sending is local for now; the real alert (location share, contacts) lands in Step 3. */
export default function Sos() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [sent, setSent] = useState(false);
  const pulse = useSharedValue(0);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/trip'));

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 900, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [pulse]);

  const halo = useAnimatedStyle(() => ({
    opacity: 0.3 + pulse.value * 0.4,
    transform: [{ scale: 1 + pulse.value * 0.25 }],
  }));

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl }]}>
      <Pressable testID="sos-close" onPress={close} hitSlop={10} style={styles.close}>
        <MaterialCommunityIcons name="close" size={24} color={colors.onSurface} />
      </Pressable>
      <View style={styles.center}>
        <View style={styles.iconWrap}>
          <Animated.View style={[styles.halo, halo]} />
          <View style={styles.iconCore}>
            <MaterialCommunityIcons name={sent ? 'shield-check' : 'alarm-light'} size={64} color={colors.onError} />
          </View>
        </View>
        {sent ? (
          <Animated.View entering={ZoomIn.duration(400)} style={styles.textBlock}>
            <MotoText variant="h1" color={colors.brandPrimary} style={styles.title}>
              SOS Sent
            </MotoText>
            <MotoText variant="body" style={styles.sub}>
              Your live location and trip details were shared with our safety crew and your emergency contacts.
            </MotoText>
          </Animated.View>
        ) : (
          <View style={styles.textBlock}>
            <MotoText variant="label" color={colors.error}>
              Emergency
            </MotoText>
            <MotoText variant="hero" style={styles.title}>
              Need help?
            </MotoText>
            <MotoText variant="body" style={styles.sub}>
              We'll alert our safety team, share your live location, and ring your emergency contacts.
            </MotoText>
          </View>
        )}
      </View>
      {sent ? (
        <Pressable testID="sos-done" onPress={close} style={[styles.primary, styles.safe]}>
          <MotoText variant="h2" color={colors.onBrandPrimary} style={styles.primaryLabel}>
            Back to Trip
          </MotoText>
        </Pressable>
      ) : (
        <Pressable testID="sos-send" onPress={() => setSent(true)} style={[styles.primary, glow(colors.error, 20)]}>
          <MaterialCommunityIcons name="alarm-light" size={22} color={colors.onError} />
          <MotoText variant="h2" color={colors.onError} style={styles.primaryLabel}>
            Send SOS Now
          </MotoText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, paddingHorizontal: spacing.xl },
  close: {
    alignSelf: 'flex-end',
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconWrap: { alignItems: 'center', justifyContent: 'center', marginBottom: spacing['2xl'] },
  halo: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: colors.error },
  iconCore: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: { alignItems: 'center' },
  title: { marginTop: spacing.sm, textAlign: 'center', fontSize: 44 },
  sub: { marginTop: spacing.md, textAlign: 'center', maxWidth: '90%' },
  primary: {
    height: 60,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.error,
  },
  safe: { backgroundColor: colors.brandPrimary },
  primaryLabel: { fontSize: 20, letterSpacing: 1 },
});
