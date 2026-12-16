import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usd, type BikeType, type Rider } from '@tblp/shared';
import { Chip, MotoText, useToast } from '@/components';
import { RIDERS } from '@/data/passenger';
import { useBooking } from '@/providers/BookingProvider';
import { colors, radius, spacing } from '@/theme';

const DATES = ['Today', 'This Week'] as const;
const TYPES: ('all' | BikeType)[] = ['all', 'sport', 'cruiser', 'standard'];

/** Passenger home: browse available riders, filter by day and bike type. */
export default function PassengerHome() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { setSelectedRider } = useBooking();
  const toast = useToast();
  const [date, setDate] = useState<(typeof DATES)[number]>('Today');
  const [type, setType] = useState<'all' | BikeType>('all');

  const riders = RIDERS.filter((r) => type === 'all' || r.bikeType === type);

  const open = (r: Rider) => {
    setSelectedRider(r);
    router.push({ pathname: '/rider-profile', params: { id: r.id } });
  };

  return (
    <View style={styles.root}>
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.brandChip}>
          <MaterialCommunityIcons name="lightning-bolt" size={16} color={colors.brandPrimary} />
          <MotoText variant="h3" style={styles.brandText}>
            TB&LP
          </MotoText>
        </View>
        <View style={styles.topRight}>
          <Pressable testID="notif-bell" onPress={() => toast.show("No new alerts — engine's quiet.")} style={styles.iconBtn}>
            <MaterialCommunityIcons name="bell-outline" size={22} color={colors.onSurface} />
            <View style={styles.bellDot} />
          </Pressable>
          <Pressable testID="home-profile-button" onPress={() => router.push('/menu')} style={styles.iconBtn}>
            <MaterialCommunityIcons name="account-outline" size={22} color={colors.onSurface} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}
      >
        <View style={styles.stickyHead}>
          <MotoText variant="h1" style={styles.title}>
            {'Available\nRiders'}
          </MotoText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {DATES.map((d) => (
              <Chip key={d} testID={`date-${d}`} label={d} active={date === d} onPress={() => setDate(d)} />
            ))}
            <Chip
              testID="date-picker"
              style={styles.chipIcon}
              onPress={() => toast.show('Date picker — coming with scheduling.')}
            >
              <MaterialCommunityIcons name="calendar-month-outline" size={18} color={colors.brandPrimary} />
            </Chip>
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {TYPES.map((t) => (
              <Chip
                key={t}
                testID={`type-${t}`}
                label={t === 'all' ? 'All' : t}
                active={type === t}
                onPress={() => setType(t)}
              />
            ))}
          </ScrollView>
        </View>

        <View style={styles.list}>
          {riders.map((r, i) => (
            <Animated.View key={r.id} entering={FadeInDown.delay(i * 60).duration(400)}>
              <RiderCard rider={r} onPress={() => open(r)} />
            </Animated.View>
          ))}
        </View>
      </ScrollView>
      {toast.node}
    </View>
  );
}

function RiderCard({ rider, onPress }: { rider: Rider; onPress: () => void }) {
  return (
    <Pressable testID={`rider-card-${rider.id}`} onPress={onPress} style={styles.card}>
      <View style={styles.cardCut} />
      <View style={styles.avatarWrap}>
        <Image source={rider.photo} style={styles.avatar} contentFit="cover" />
        {rider.verified ? (
          <View style={styles.verified}>
            <MaterialCommunityIcons name="shield-check" size={12} color={colors.onBrandPrimary} />
          </View>
        ) : null}
      </View>
      <View style={styles.cardMid}>
        <View style={styles.nameRow}>
          <MotoText variant="h3" numberOfLines={1} style={styles.name}>
            {rider.name}
          </MotoText>
          <View style={styles.ratingChip}>
            <MaterialCommunityIcons name="star" size={12} color={colors.brandPrimary} />
            <MotoText variant="label" color={colors.brandPrimary}>
              {rider.rating.toFixed(1)}
            </MotoText>
          </View>
        </View>
        <View style={styles.bikeRow}>
          <MaterialCommunityIcons name="motorbike" size={13} color={colors.info} />
          <MotoText variant="caption" numberOfLines={1} style={{ flex: 1 }}>
            {`${rider.bikeLabel} · ${rider.bikeType.toUpperCase()}`}
          </MotoText>
        </View>
        <View style={styles.metaRow}>
          <View style={styles.rateChip}>
            <MotoText variant="label" color={colors.onBrandPrimary}>{`${usd(rider.hourlyRate)}/HR`}</MotoText>
          </View>
          <MotoText variant="caption">{`${rider.totalRides.toLocaleString('en-US')} rides`}</MotoText>
        </View>
      </View>
      <Image source={rider.bikeThumb} style={styles.bikeThumb} contentFit="cover" />
      <MaterialCommunityIcons name="chevron-right" size={22} color={colors.brandPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  brandChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 40,
  },
  brandText: { fontSize: 18, letterSpacing: 1 },
  topRight: { flexDirection: 'row', gap: spacing.sm },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.brandPrimary,
  },
  stickyHead: { backgroundColor: colors.surface, paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  title: { fontSize: 36, lineHeight: 34, marginBottom: spacing.md },
  chipRow: { gap: spacing.sm, paddingBottom: spacing.sm, paddingRight: spacing.lg },
  chipIcon: { width: 44, alignItems: 'center' },
  list: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    borderLeftColor: colors.brandPrimary,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  cardCut: {
    position: 'absolute',
    top: -18,
    right: -18,
    width: 40,
    height: 40,
    backgroundColor: colors.surfaceTertiary,
    transform: [{ rotate: '45deg' }],
  },
  avatarWrap: { width: 56, height: 56 },
  avatar: { width: 56, height: 56, borderRadius: 28, borderWidth: 2, borderColor: colors.chromeMid },
  verified: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surfaceSecondary,
  },
  cardMid: { flex: 1, gap: 4 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { fontSize: 17, flex: 1 },
  ratingChip: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  bikeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 2 },
  rateChip: {
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  bikeThumb: { width: 44, height: 44, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border },
});
