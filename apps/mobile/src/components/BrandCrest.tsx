import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';

const logo = require('../assets/logo.webp');

/** The TB&LP crest with a breathing lime halo behind it. */
export function BrandCrest({ size = 180, pulse = true }: { size?: number; pulse?: boolean }) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (pulse) p.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [pulse, p]);
  const halo = useAnimatedStyle(() => ({
    opacity: 0.25 + p.value * 0.35,
    transform: [{ scale: 0.9 + p.value * 0.14 }],
  }));
  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Animated.View style={[styles.halo, { width: size * 0.9, height: size * 0.9, borderRadius: size }, halo]} />
      <Image source={logo} style={{ width: size, height: size }} contentFit="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  halo: {
    position: 'absolute',
    backgroundColor: colors.brandPrimary,
    shadowColor: colors.brandPrimary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 40,
    elevation: 20,
  },
});
