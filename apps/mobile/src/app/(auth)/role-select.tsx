import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Role } from '@tblp/shared';
import { CarbonBackground, IgnitionButton, MotoText } from '@/components';
import { useAuth } from '@/providers/AuthProvider';
import { colors, glow, radius, spacing } from '@/theme';

const ROLES: { role: Role; title: string; sub: string; icon: 'map-marker-path' | 'motorbike'; image: string }[] = [
  {
    role: 'passenger',
    title: 'Passenger',
    sub: 'Ride pillion. Point A to Z.',
    icon: 'map-marker-path',
    image: 'https://images.unsplash.com/photo-1599179110897-2e0afe4a8b35?crop=entropy&cs=srgb&fm=jpg&q=85&w=800',
  },
  {
    role: 'rider',
    title: 'Rider',
    sub: 'Fire the ignition. Get paid.',
    icon: 'motorbike',
    image: 'https://images.unsplash.com/photo-1591260035149-2829f11fdefe?crop=entropy&cs=srgb&fm=jpg&q=85&w=800',
  },
];

export default function RoleSelect() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setRole } = useAuth();
  const [picked, setPicked] = useState<Role>('passenger');

  return (
    <CarbonBackground>
      <View style={[styles.container, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg }]}>
        <MotoText variant="label" color={colors.brandPrimary}>
          Pick your lane
        </MotoText>
        <MotoText variant="h1" style={styles.title}>
          {'How do you\nroll?'}
        </MotoText>
        <MotoText variant="body" style={styles.hint}>
          You can switch modes anytime from your profile.
        </MotoText>

        <View style={styles.cards}>
          {ROLES.map((r, i) => {
            const active = picked === r.role;
            return (
              <Animated.View key={r.role} entering={FadeInDown.delay(i * 120).duration(500)} style={styles.cardWrap}>
                <Pressable
                  testID={`role-card-${r.role}`}
                  onPress={() => setPicked(r.role)}
                  style={[styles.card, active && styles.cardActive, active && glow(colors.brandPrimary, 18)]}
                >
                  <Image source={r.image} style={styles.cardImg} contentFit="cover" />
                  <LinearGradient colors={['rgba(10,10,10,0.35)', 'rgba(10,10,10,0.92)']} style={StyleSheet.absoluteFill} />
                  <View style={[styles.cut, active && styles.cutActive]} />
                  <View style={styles.cardInner}>
                    <View style={[styles.iconBox, active && styles.iconBoxActive]}>
                      <MaterialCommunityIcons
                        name={r.icon}
                        size={30}
                        color={active ? colors.onBrandPrimary : colors.brandPrimary}
                      />
                    </View>
                    <View style={styles.cardText}>
                      <MotoText variant="h2">{r.title}</MotoText>
                      <MotoText variant="caption" style={{ marginTop: 2 }}>
                        {r.sub}
                      </MotoText>
                    </View>
                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active ? <MaterialCommunityIcons name="check-bold" size={16} color={colors.onBrandPrimary} /> : null}
                    </View>
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>

        <IgnitionButton
          testID="role-continue-button"
          label="Continue"
          icon="arrow-right-thick"
          onPress={() => {
            setRole(picked);
            router.push({ pathname: '/(auth)/sign-up', params: { role: picked } });
          }}
        />
      </View>
    </CarbonBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.xl },
  title: { marginTop: spacing.xs, fontSize: 42, lineHeight: 40 },
  hint: { marginTop: spacing.sm, marginBottom: spacing.xl },
  cards: { flex: 1, gap: spacing.lg, justifyContent: 'center' },
  cardWrap: { flex: 1, maxHeight: 220 },
  card: { flex: 1, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  cardActive: { borderColor: colors.brandPrimary, borderWidth: 2 },
  cardImg: { ...StyleSheet.absoluteFill, opacity: 0.85 },
  cut: {
    position: 'absolute',
    top: 0,
    right: -40,
    width: 90,
    height: '160%',
    backgroundColor: 'rgba(255,255,255,0.04)',
    transform: [{ rotate: '18deg' }],
  },
  cutActive: { backgroundColor: 'rgba(166,226,46,0.12)' },
  cardInner: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: spacing.lg },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: { backgroundColor: colors.brandPrimary, borderColor: colors.brandHighlight },
  cardText: { flex: 1 },
  radio: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: { backgroundColor: colors.brandPrimary, borderColor: colors.brandPrimary },
});
