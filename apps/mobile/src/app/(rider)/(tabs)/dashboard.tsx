import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usd } from '@tblp/shared';
import { MotoText } from '@/components';
import { REQUESTS, RIDER_BOOKINGS, RIDER_ME } from '@/data/rider';
import { colors, glow, radius, spacing } from '@/theme';

/** Rider home: go-live toggle, pending requests, next ride, today's earnings and shortcuts. */
export default function RiderDashboard() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [live, setLive] = useState(true);
  const next = RIDER_BOOKINGS.find((b) => b.status === 'CONFIRMED');
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, [pulse]);
  const pulseStyle = useAnimatedStyle(() => ({ opacity: 0.5 + pulse.value * 0.5 }));

  const ink = live ? colors.onBrandPrimary : colors.info;

  return (
    <View style={styles.root}>
      <View style={[styles.top, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable testID="rider-menu" onPress={() => router.push('/menu')} style={styles.topL}>
          <Image source={RIDER_ME.photo} style={styles.avatar} contentFit="cover" />
          <View>
            <MotoText variant="label" color={colors.info}>
              Rider
            </MotoText>
            <MotoText variant="h3" style={{ fontSize: 18 }}>
              {RIDER_ME.name}
            </MotoText>
          </View>
        </Pressable>
        <Pressable testID="rider-bell" onPress={() => router.push('/requests')} style={styles.bell}>
          <MaterialCommunityIcons name="bell-outline" size={22} color={colors.onSurface} />
          <View style={styles.bellBadge}>
            <MotoText variant="label" color={colors.onBrandPrimary}>
              {String(REQUESTS.length)}
            </MotoText>
          </View>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        <Pressable testID="status-toggle" onPress={() => setLive((v) => !v)}>
          <Animated.View
            style={[
              styles.banner,
              live ? styles.bannerLive : styles.bannerOff,
              live && glow(colors.brandPrimary, 20),
              live && pulseStyle,
            ]}
          >
            <View style={styles.bannerCut} />
            <MaterialCommunityIcons name="motorbike" size={44} color={ink} />
            <View style={{ flex: 1 }}>
              <MotoText variant="h1" color={live ? colors.onBrandPrimary : colors.onSurface} style={{ fontSize: 30 }}>
                {live ? "You're Live" : 'Off The Road'}
              </MotoText>
              <MotoText variant="label" color={ink}>
                {RIDER_ME.todaySlot}
              </MotoText>
            </View>
            <MaterialCommunityIcons name={live ? 'power' : 'power-off'} size={22} color={ink} />
          </Animated.View>
        </Pressable>

        <Pressable testID="pending-requests" onPress={() => router.push('/requests')} style={styles.pending}>
          <View style={styles.pendDot} />
          <MotoText variant="h3" color={colors.brandPrimary} style={{ flex: 1, fontSize: 16 }}>
            {`${REQUESTS.length} Pending Requests`}
          </MotoText>
          <MaterialCommunityIcons name="chevron-right" size={22} color={colors.brandPrimary} />
        </Pressable>

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <MotoText variant="label" color={colors.info}>
              Next Ride
            </MotoText>
            <Pressable testID="view-all-rides" onPress={() => router.push('/bookings')}>
              <MotoText variant="label" color={colors.brandPrimary}>
                View All
              </MotoText>
            </Pressable>
          </View>
          {next ? (
            <View style={styles.nextRow}>
              <Image source={next.photo} style={styles.nAvatar} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <MotoText variant="h3" style={{ fontSize: 16 }}>
                  {next.name}
                </MotoText>
                <MotoText variant="caption" numberOfLines={1}>
                  {next.stops.join(' → ')}
                </MotoText>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 15 }}>
                  {next.when}
                </MotoText>
                <MotoText variant="caption">{next.time}</MotoText>
              </View>
            </View>
          ) : null}
        </View>

        <View style={styles.earn}>
          <MotoText variant="label" color={colors.info}>
            Today
          </MotoText>
          <MotoText variant="metric" color={colors.brandPrimary} style={{ fontSize: 40 }}>
            {usd(RIDER_ME.todayEarnings)}
          </MotoText>
          <MotoText variant="caption">{`This week: ${usd(RIDER_ME.weekEarnings)}`}</MotoText>
        </View>

        <View style={styles.quick}>
          <Pressable testID="qa-availability" onPress={() => router.push('/availability')} style={styles.qaBtn}>
            <MaterialCommunityIcons name="calendar-clock" size={24} color={colors.brandPrimary} />
            <MotoText variant="h3" style={{ fontSize: 13 }}>
              Set Availability
            </MotoText>
          </Pressable>
          <Pressable testID="qa-garage" onPress={() => router.push('/garage')} style={styles.qaBtn}>
            <MaterialCommunityIcons name="wrench" size={24} color={colors.brandPrimary} />
            <MotoText variant="h3" style={{ fontSize: 13 }}>
              My Garage
            </MotoText>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const card = {
  backgroundColor: colors.surfaceSecondary,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.md,
} as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  topL: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 46, height: 46, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.brandPrimary },
  bell: { ...card, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  bellBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: spacing.lg, gap: spacing.lg },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 2,
  },
  bannerLive: { backgroundColor: colors.brandPrimary, borderColor: colors.brandHighlight },
  bannerOff: { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
  bannerCut: {
    position: 'absolute',
    top: -24,
    right: -24,
    width: 60,
    height: 60,
    backgroundColor: 'rgba(0,0,0,0.12)',
    transform: [{ rotate: '45deg' }],
  },
  pending: {
    ...card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderColor: colors.brandPrimary,
    borderLeftWidth: 4,
  },
  pendDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brandPrimary },
  card: { ...card, padding: spacing.md, gap: spacing.md },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  nAvatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: colors.chromeMid },
  earn: { ...card, padding: spacing.lg, borderLeftWidth: 4, borderLeftColor: colors.brandPrimary },
  quick: { flexDirection: 'row', gap: spacing.md },
  qaBtn: { ...card, flex: 1, alignItems: 'center', gap: 6, padding: spacing.lg },
});
