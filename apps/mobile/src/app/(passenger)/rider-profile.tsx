import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usd } from '@tblp/shared';
import { IgnitionButton, MotoText } from '@/components';
import { FooterBar } from '@/components/Section';
import { getRider } from '@/data/passenger';
import { useBooking } from '@/providers/BookingProvider';
import { colors, radius, spacing } from '@/theme';

const VERIFICATIONS = ['License', 'Bike Reg', 'ID'];

/** Rider detail: hero photo, stats, bikes, verifications, zones, hourly rate and reviews. */
export default function RiderProfile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { setSelectedRider } = useBooking();
  const rider = getRider(id);

  useEffect(() => {
    setSelectedRider(rider);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}>
        <View style={styles.hero}>
          <Image source={rider.photo} style={StyleSheet.absoluteFill} contentFit="cover" />
          <LinearGradient
            colors={['rgba(10,10,10,0.2)', 'rgba(10,10,10,0.9)', colors.surface]}
            locations={[0, 0.6, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.angleCut} />
          <Pressable
            testID="header-back-button"
            onPress={() => router.back()}
            hitSlop={10}
            style={[styles.back, { top: insets.top + spacing.sm }]}
          >
            <MaterialCommunityIcons name="chevron-left" size={26} color={colors.onSurface} />
          </Pressable>
          <View style={styles.heroText}>
            <View style={styles.nameRow}>
              <MotoText variant="hero" style={styles.name}>
                {rider.name}
              </MotoText>
              {rider.verified ? <MaterialCommunityIcons name="shield-check" size={26} color={colors.brandPrimary} /> : null}
            </View>
            <View style={styles.statsBar}>
              <Stat value={rider.totalRides.toLocaleString()} label="Rides" />
              <View style={styles.statDiv} />
              <Stat value={`${rider.rating.toFixed(1)} ★`} label="Rating" />
              <View style={styles.statDiv} />
              <Stat value={String(rider.memberSince)} label="Since" />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <MotoText variant="label" color={colors.brandPrimary}>
            The Machine
          </MotoText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.bikeScroll}>
            {rider.bikes.map((b) => (
              <View key={b.id} style={[styles.bikeCard, { width: width * 0.72 }]}>
                <Image source={b.photo} style={styles.bikeImg} contentFit="cover" />
                <View style={styles.bikeInfo}>
                  <MotoText variant="h3" numberOfLines={1} style={{ fontSize: 16 }}>
                    {`${b.brand} ${b.model}`}
                  </MotoText>
                  <View style={styles.chipRow}>
                    <SmallChip text={String(b.year)} />
                    <SmallChip text={b.engine} />
                    <SmallChip text={b.color} />
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={styles.verifs}>
            {VERIFICATIONS.map((v) => (
              <View key={v} style={styles.verifBadge}>
                <MaterialCommunityIcons name="check-decagram" size={14} color={colors.brandPrimary} />
                <MotoText variant="label" color={colors.onSurface}>
                  {v}
                </MotoText>
              </View>
            ))}
          </View>

          <MotoText variant="label" color={colors.brandPrimary} style={styles.secLabel}>
            About
          </MotoText>
          <MotoText variant="body">{rider.bio}</MotoText>

          <MotoText variant="label" color={colors.brandPrimary} style={styles.secLabel}>
            Riding Zones
          </MotoText>
          <View style={styles.chipRow}>
            <MotoText variant="bodyStrong" style={{ fontSize: 14 }}>
              {'Los Angeles — '}
            </MotoText>
            {rider.zones.map((z) => (
              <SmallChip key={z} text={z} caption />
            ))}
          </View>

          <View style={styles.rateCard}>
            <View>
              <MotoText variant="label" color={colors.info}>
                Platform Rate
              </MotoText>
              <MotoText variant="hero" color={colors.brandPrimary} style={styles.rate}>
                {usd(rider.hourlyRate)}
              </MotoText>
            </View>
            <MotoText variant="h3" color={colors.info} style={{ fontSize: 16 }}>
              / HOUR
            </MotoText>
          </View>

          <MotoText variant="label" color={colors.brandPrimary} style={styles.secLabel}>
            Ride Reviews
          </MotoText>
          <View style={{ gap: spacing.md }}>
            {rider.reviews.map((r) => (
              <View key={r.id} style={styles.review}>
                <View style={styles.reviewAccent} />
                <View style={styles.reviewHead}>
                  <MotoText variant="h3" style={{ fontSize: 15 }}>
                    {r.name}
                  </MotoText>
                  <View style={styles.reviewRating}>
                    <MaterialCommunityIcons name="star" size={12} color={colors.brandPrimary} />
                    <MotoText variant="label" color={colors.brandPrimary}>
                      {r.rating.toFixed(1)}
                    </MotoText>
                  </View>
                  <MotoText variant="caption">{r.date}</MotoText>
                </View>
                <MotoText variant="body" style={{ fontSize: 13 }}>
                  {r.text}
                </MotoText>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <FooterBar bottomInset={insets.bottom}>
        <IgnitionButton
          testID="book-rider-button"
          label="Book This Rider"
          icon="motorbike"
          onPress={() => router.push('/booking')}
        />
      </FooterBar>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <MotoText variant="h2" color={colors.brandPrimary} style={{ fontSize: 18 }}>
        {value}
      </MotoText>
      <MotoText variant="label" color={colors.info}>
        {label}
      </MotoText>
    </View>
  );
}

function SmallChip({ text, caption }: { text: string; caption?: boolean }) {
  return (
    <View style={styles.smallChip}>
      <MotoText variant={caption ? 'caption' : 'label'} color={colors.onSurface}>
        {text}
      </MotoText>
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
  hero: { height: 420 },
  angleCut: {
    position: 'absolute',
    bottom: -1,
    left: -20,
    right: -20,
    height: 60,
    backgroundColor: colors.surface,
    transform: [{ rotate: '-4deg' }],
  },
  back: {
    position: 'absolute',
    left: spacing.lg,
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: 'rgba(22,22,22,0.8)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroText: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: spacing.xl },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { fontSize: 44, lineHeight: 44 },
  statsBar: { ...card, flexDirection: 'row', alignItems: 'center', marginTop: spacing.md, paddingVertical: spacing.sm },
  stat: { flex: 1, alignItems: 'center' },
  statDiv: { width: 1, height: 28, backgroundColor: colors.divider },
  section: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  bikeScroll: { gap: spacing.md, paddingVertical: spacing.md, paddingRight: spacing.lg },
  bikeCard: { ...card, overflow: 'hidden' },
  bikeImg: { width: '100%', height: 130 },
  bikeInfo: { padding: spacing.md, gap: spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  smallChip: {
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  verifs: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  verifBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(166,226,46,0.1)',
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
  },
  secLabel: { marginTop: spacing.xl, marginBottom: spacing.sm },
  rateCard: {
    ...card,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderColor: colors.brandPrimary,
    borderLeftWidth: 5,
  },
  rate: { fontSize: 40, lineHeight: 42 },
  review: { ...card, padding: spacing.md, paddingLeft: spacing.lg, overflow: 'hidden', gap: 4 },
  reviewAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: colors.brandPrimary },
  reviewHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  reviewRating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
});
