import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usd } from '@tblp/shared';
import { IgnitionButton, MockMap, MotoText, RouteRail, type MapPoint, type MapStop, type RailNode } from '@/components';
import { MAP_COORDS, RIDER_BOOKINGS } from '@/data/rider';
import { colors, radius, spacing } from '@/theme';

type Phase = 'enroute' | 'arrived' | 'waiting' | 'confirmed';

const stopName = (i: number, last: number) => (i === 0 ? 'Pickup' : i === last ? 'Final Drop' : `Stop ${i}`);

/**
 * The rider's side of a live ride. Each stop needs the rider and the passenger to confirm;
 * the passenger's confirmation is simulated until the WebSocket trip channel lands in Step 3.
 */
export default function ActiveRide() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const booking = RIDER_BOOKINGS.find((b) => b.id === id) ?? RIDER_BOOKINGS[0];
  const stops = useMemo(
    () =>
      booking.stops.map((name, i) => ({
        name,
        ...MAP_COORDS[Math.min(i, MAP_COORDS.length - 1)],
        role: (i === 0 ? 'pickup' : i === booking.stops.length - 1 ? 'dropoff' : 'stop') as MapStop['role'],
      })),
    [booking],
  );
  const last = stops.length - 1;
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('enroute');
  const [bike, setBike] = useState<MapPoint>({ x: stops[0].x - 0.14, y: stops[0].y - 0.1 });

  useEffect(() => {
    if (phase !== 'enroute') return;
    const from = index === 0 ? { x: stops[0].x - 0.14, y: stops[0].y - 0.1 } : { x: stops[index - 1].x, y: stops[index - 1].y };
    const to = { x: stops[index].x, y: stops[index].y };
    let t = 0;
    setBike(from);
    const timer = setInterval(() => {
      t += 0.05;
      if (t >= 1) {
        clearInterval(timer);
        setBike(to);
        setPhase('arrived');
        return;
      }
      setBike({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
    }, 110);
    return () => clearInterval(timer);
  }, [phase, index, stops]);

  useEffect(() => {
    if (phase !== 'waiting') return;
    const t = setTimeout(() => setPhase('confirmed'), 1500);
    return () => clearTimeout(t);
  }, [phase]);

  const next = () => {
    if (index < last) {
      setIndex((i) => i + 1);
      setPhase('enroute');
    } else {
      router.replace({ pathname: '/rate-passenger', params: { id: booking.id } });
    }
  };

  const nodes: RailNode[] = stops.map((s, i) => ({
    label: s.name,
    role: s.role,
    status: i < index ? 'done' : i === index ? (phase === 'enroute' ? 'current' : 'done') : 'upcoming',
  }));
  const headline =
    phase === 'enroute'
      ? index === 0
        ? 'Heading to Pickup'
        : `Heading to ${stopName(index, last)}`
      : phase === 'arrived'
        ? `Reached ${stopName(index, last)}`
        : phase === 'waiting'
          ? 'Waiting for passenger…'
          : 'Both Confirmed';
  const progress = Math.min(1, index / last);
  const isLast = index === last;

  return (
    <View style={styles.root}>
      <View style={styles.mapWrap}>
        <MockMap stops={stops.map((s) => ({ x: s.x, y: s.y, role: s.role }))} vehicle={bike} dim style={StyleSheet.absoluteFill} />
        <View style={[styles.banner, { top: insets.top + spacing.md }]}>
          <View style={styles.bannerDot} />
          <View style={{ flex: 1 }}>
            <MotoText variant="label" color={colors.brandPrimary}>
              {`LEG ${Math.min(index + (phase === 'enroute' ? 1 : 0), last)}/${last} · LIVE`}
            </MotoText>
            <MotoText variant="h3" numberOfLines={1} style={{ fontSize: 16 }}>
              {headline}
            </MotoText>
          </View>
          <MaterialCommunityIcons name="motorbike" size={22} color={colors.brandPrimary} />
        </View>
      </View>

      <View style={[styles.panel, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.inline}>
          <Image source={booking.photo} style={styles.avatar} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <MotoText variant="h3" style={{ fontSize: 16 }}>
              {booking.name}
            </MotoText>
            <MotoText variant="caption">{`${booking.stops.length} stops · ${usd(booking.fare)}`}</MotoText>
          </View>
          <View style={styles.progressPill}>
            <MotoText variant="label" color={colors.brandPrimary}>{`${Math.round(progress * 100)}%`}</MotoText>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: spacing.md }}>
          <RouteRail nodes={nodes} />
        </ScrollView>

        {phase === 'enroute' ? (
          <IgnitionButton
            testID="ride-arrived"
            label={`Arrived · ${stopName(index, last)}`}
            icon="map-marker-check"
            onPress={() => setPhase('arrived')}
          />
        ) : null}
        {phase === 'arrived' ? (
          <View style={styles.confirmCard}>
            <View style={styles.inline}>
              <MaterialCommunityIcons name="map-marker-check" size={20} color={colors.brandPrimary} />
              <MotoText variant="h3" style={{ fontSize: 16, flex: 1 }}>
                {`Confirm arrival at ${stopName(index, last)}?`}
              </MotoText>
            </View>
            <MotoText variant="caption">Both you and the passenger must confirm this stop.</MotoText>
            <IgnitionButton testID="ride-confirm" label="Confirm Arrival" icon="check-bold" onPress={() => setPhase('waiting')} />
          </View>
        ) : null}
        {phase === 'waiting' ? (
          <View style={styles.waiting}>
            <MaterialCommunityIcons name="progress-clock" size={18} color={colors.warning} />
            <MotoText variant="bodyStrong" color={colors.warning} style={{ fontSize: 14 }}>
              Waiting for passenger to confirm…
            </MotoText>
          </View>
        ) : null}
        {phase === 'confirmed' && !isLast ? (
          <View style={styles.confirmCard}>
            <View style={styles.inline}>
              <MaterialCommunityIcons name="check-circle" size={20} color={colors.brandPrimary} />
              <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 16, flex: 1 }}>
                Both Confirmed ✓
              </MotoText>
            </View>
            <IgnitionButton testID="ride-next" label="Continue Ride" icon="arrow-right-bold" onPress={next} />
          </View>
        ) : null}
        {phase === 'confirmed' && isLast ? (
          <View style={styles.cashCard}>
            <View style={styles.inline}>
              <MaterialCommunityIcons name="cash-multiple" size={22} color={colors.brandPrimary} />
              <MotoText variant="h3" style={{ fontSize: 16, flex: 1 }}>
                Collect Fare
              </MotoText>
            </View>
            <MotoText variant="metric" color={colors.brandPrimary} style={{ fontSize: 40 }}>
              {usd(booking.fare)}
            </MotoText>
            <MotoText variant="caption">Confirm cash received to wrap up the ride.</MotoText>
            <View style={{ alignSelf: 'stretch' }}>
              <IgnitionButton testID="ride-finish" label="Confirm & Rate Passenger" icon="flag-checkered" onPress={next} />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  mapWrap: { height: '38%' },
  banner: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderLeftWidth: 4,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  bannerDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brandPrimary },
  panel: {
    flex: 1,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: colors.chromeMid, marginRight: 4 },
  progressPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderRadius: radius.sm,
  },
  confirmCard: {
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderLeftWidth: 4,
    borderRadius: radius.md,
    gap: spacing.sm,
  },
  cashCard: {
    padding: spacing.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderRadius: radius.md,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  waiting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 58,
    backgroundColor: colors.surfaceTertiary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
