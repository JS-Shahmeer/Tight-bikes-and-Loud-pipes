import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '@/theme';

function Ring({ delay, size }: { delay: number; size: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2200, easing: Easing.out(Easing.ease) }), -1, false));
  }, [p, delay]);
  const style = useAnimatedStyle(() => ({ opacity: 0.6 * (1 - p.value), transform: [{ scale: 0.3 + p.value }] }));
  return <Animated.View style={[styles.ring, { width: size, height: size, borderRadius: size / 2 }, style]} />;
}

/** Sonar-style "searching for riders" animation. */
export function RadarPulse({ size = 240 }: { size?: number }) {
  const spin = useSharedValue(0);
  useEffect(() => {
    spin.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.linear }), -1, false);
  }, [spin]);
  const sweep = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Ring delay={0} size={size} />
      <Ring delay={730} size={size} />
      <Ring delay={1460} size={size} />
      <Animated.View style={[styles.sweep, { width: size, height: size, borderRadius: size / 2 }, sweep]}>
        <View style={styles.sweepArm} />
      </Animated.View>
      <View style={styles.core}>
        <MaterialCommunityIcons name="motorbike" size={40} color={colors.onBrandPrimary} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  ring: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: colors.brandPrimary,
    backgroundColor: 'rgba(166,226,46,0.05)',
  },
  sweep: { position: 'absolute', alignItems: 'center' },
  sweepArm: { width: 2, height: '50%', backgroundColor: colors.brandPrimary, opacity: 0.5 },
  core: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.brandPrimary,
    shadowOpacity: 1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 0 },
    elevation: 16,
  },
});
