import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PLATFORM_COMMISSION, usd } from '@tblp/shared';
import { Gauge, IgnitionButton, MockMap, MotoText, ScreenHeader, type MapStop } from '@/components';
import { MAP_COORDS, REQUESTS, RIDER_ME, urgencyColor } from '@/data/rider';
import { colors, glow, radius, spacing } from '@/theme';

const toSeconds = (hms: string) => {
  const [h, m, s] = hms.split(':').map((n) => parseInt(n, 10));
  return h * 3600 + m * 60 + s;
};
const pad = (n: number) => Math.floor(n).toString().padStart(2, '0');
const toHms = (sec: number) => `${pad(sec / 3600)}:${pad((sec % 3600) / 60)}:${pad(sec % 60)}`;

/** Full request: route, timing, a live expiry gauge and the fare split (rider keeps 90%). */
export default function RequestDetail() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const req = REQUESTS.find((r) => r.id === id) ?? REQUESTS[0];
  const total = useMemo(() => toSeconds(req.expires), [req.expires]);
  const [left, setLeft] = useState(total);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (accepted) return;
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [accepted]);

  useEffect(() => {
    if (!accepted) return;
    const t = setTimeout(() => router.replace('/dashboard'), 1500);
    return () => clearTimeout(t);
  }, [accepted, router]);

  const commission = req.fare * PLATFORM_COMMISSION;
  const net = req.fare - commission;
  const route = [req.pickup, ...req.stops];
  const mapStops: MapStop[] = route.map((_, i) => ({
    ...MAP_COORDS[Math.min(i, MAP_COORDS.length - 1)],
    role: i === 0 ? 'pickup' : i === route.length - 1 ? 'dropoff' : 'stop',
  }));
  const tint = urgencyColor(req.urgency);

  return (
    <View style={styles.root}>
      <ScreenHeader eyebrow="Booking request" title="Ride Detail" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 140 }]}
      >
        <View style={styles.pax}>
          <Image source={req.photo} style={styles.avatar} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <MotoText variant="h2" style={{ fontSize: 22 }}>
              {req.name}
            </MotoText>
            <View style={styles.inline}>
              <MaterialCommunityIcons name="star" size={13} color={colors.brandPrimary} />
              <MotoText variant="caption">{`${req.rating.toFixed(1)} · ${req.trips} rides · Since ${req.memberSince}`}</MotoText>
            </View>
          </View>
          <View style={styles.typeChip}>
            <MotoText variant="label" color={colors.onBrandPrimary}>
              {req.type}
            </MotoText>
          </View>
        </View>

        <View style={styles.mapWrap}>
          <MockMap stops={mapStops} dim style={StyleSheet.absoluteFill} />
          <View style={styles.mapTag}>
            <MaterialCommunityIcons name="map-marker-path" size={14} color={colors.brandPrimary} />
            <MotoText variant="label" color={colors.brandPrimary}>{`${route.length} stops`}</MotoText>
          </View>
        </View>

        <View style={styles.card}>
          {route.map((name, i) => {
            const isEnd = i === route.length - 1;
            return (
              <View key={`${name}-${i}`} style={styles.routeRow}>
                <View style={[styles.routeDot, isEnd && styles.routeDotEnd]}>
                  {isEnd ? (
                    <MaterialCommunityIcons name="flag-checkered" size={12} color={colors.surface} />
                  ) : (
                    <MotoText variant="label" color={colors.onBrandPrimary}>
                      {i === 0 ? 'A' : String(i)}
                    </MotoText>
                  )}
                </View>
                <MotoText variant="bodyStrong" style={{ fontSize: 15 }}>
                  {name}
                </MotoText>
              </View>
            );
          })}
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaCell}>
            <MaterialCommunityIcons name="calendar-clock" size={18} color={colors.brandPrimary} />
            <MotoText variant="h3" style={{ fontSize: 14 }}>{`${req.date} · ${req.time}`}</MotoText>
            <MotoText variant="caption">{`${req.hours} hours`}</MotoText>
          </View>
          <View style={styles.metaCell}>
            <MaterialCommunityIcons name="motorbike" size={18} color={colors.brandPrimary} />
            <MotoText variant="h3" style={{ fontSize: 14 }}>
              {req.bike}
            </MotoText>
            <MotoText variant="caption">Requested ride</MotoText>
          </View>
        </View>

        <View style={[styles.card, { alignItems: 'center', padding: spacing.lg }]}>
          <Gauge
            size={180}
            value={left}
            min={0}
            max={total}
            progressColor={tint}
            centerTop="Expires in"
            centerValue={toHms(left)}
            centerBottom={req.urgency.toUpperCase()}
            showNeedle={false}
          />
        </View>

        <View style={styles.card}>
          <MotoText variant="label" color={colors.info}>
            Fare Breakdown
          </MotoText>
          <View style={styles.fareRow}>
            <MotoText variant="body" style={{ fontSize: 14 }}>{`${usd(RIDER_ME.hourlyRate)}/hr × ${req.hours}h`}</MotoText>
            <MotoText variant="bodyStrong" style={{ fontSize: 14 }}>
              {usd(req.fare)}
            </MotoText>
          </View>
          <View style={styles.fareRow}>
            <MotoText variant="body" color={colors.info} style={{ fontSize: 14 }}>
              {`Platform commission (${Math.round(PLATFORM_COMMISSION * 100)}%)`}
            </MotoText>
            <MotoText variant="bodyStrong" color={colors.info} style={{ fontSize: 14 }}>
              {`- ${usd(commission)}`}
            </MotoText>
          </View>
          <View style={styles.divider} />
          <View style={styles.fareRow}>
            <MotoText variant="h3" style={{ fontSize: 16 }}>
              Your earnings
            </MotoText>
            <MotoText variant="metric" color={colors.brandPrimary} style={{ fontSize: 26 }}>
              {usd(net)}
            </MotoText>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Pressable testID="detail-decline" onPress={() => router.back()} style={styles.decline}>
          <MotoText variant="h3" color={colors.info} style={{ fontSize: 14 }}>
            Decline
          </MotoText>
        </Pressable>
        <View style={{ flex: 1 }}>
          <IgnitionButton testID="detail-accept" label="Accept & Confirm" icon="check-bold" onPress={() => setAccepted(true)} />
        </View>
      </View>

      {accepted ? (
        <Animated.View entering={FadeIn.duration(200)} style={styles.overlay} pointerEvents="none">
          <Animated.View entering={ZoomIn.duration(400)} style={[styles.overlayBadge, glow(colors.brandPrimary, 30)]}>
            <View style={{ transform: [{ rotate: '-45deg' }] }}>
              <MaterialCommunityIcons name="check-decagram" size={72} color={colors.brandPrimary} />
            </View>
          </Animated.View>
          <MotoText variant="h1" style={{ fontSize: 34, marginTop: spacing.lg }}>
            Booked!
          </MotoText>
          <MotoText variant="body" style={{ marginTop: spacing.sm }}>{`${req.name} is on your calendar.`}</MotoText>
        </Animated.View>
      ) : null}
    </View>
  );
}

const panel = {
  backgroundColor: colors.surfaceSecondary,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.md,
} as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg, gap: spacing.lg },
  pax: {
    ...panel,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.brandPrimary,
  },
  avatar: { width: 56, height: 56, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.brandPrimary },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  typeChip: {
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  mapWrap: { height: 170, borderRadius: radius.md, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  mapTag: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  card: { ...panel, padding: spacing.md, gap: spacing.sm },
  routeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  routeDot: {
    width: 24,
    height: 24,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeDotEnd: { backgroundColor: colors.onSurface },
  metaGrid: { flexDirection: 'row', gap: spacing.md },
  metaCell: { ...panel, flex: 1, gap: 4, padding: spacing.md },
  fareRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: 4 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  decline: {
    height: 58,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(10,10,10,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayBadge: {
    width: 130,
    height: 130,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
});
