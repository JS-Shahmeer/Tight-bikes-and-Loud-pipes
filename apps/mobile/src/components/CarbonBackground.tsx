import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/theme';

type Props = { children?: ReactNode; style?: StyleProp<ViewStyle>; glow?: boolean };

/** Dark carbon backdrop with diagonal streaks and a faint lime top glow. */
export function CarbonBackground({ children, style, glow = true }: Props) {
  return (
    <View style={[styles.root, style]}>
      <View style={[styles.streak, styles.streakA]} />
      <View style={[styles.streak, styles.streakB]} />
      <View style={styles.stripe} />
      {glow ? (
        <LinearGradient
          colors={['rgba(166,226,46,0.10)', 'transparent']}
          style={styles.topGlow}
          pointerEvents="none"
        />
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, overflow: 'hidden' },
  streak: {
    position: 'absolute',
    width: 700,
    height: 90,
    backgroundColor: '#111111',
    transform: [{ rotate: '-24deg' }],
    opacity: 0.7,
  },
  streakA: { top: 120, left: -120 },
  streakB: { top: 420, left: -60, backgroundColor: '#0F0F0F', height: 140 },
  stripe: {
    position: 'absolute',
    width: 6,
    height: 900,
    backgroundColor: colors.brandPrimary,
    opacity: 0.14,
    right: 48,
    top: -100,
    transform: [{ rotate: '18deg' }],
  },
  topGlow: { position: 'absolute', top: 0, left: 0, right: 0, height: 260 },
});
