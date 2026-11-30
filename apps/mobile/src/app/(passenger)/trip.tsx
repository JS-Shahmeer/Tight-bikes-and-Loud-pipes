import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { IgnitionButton, MockMap, MotoText, RouteRail, useToast, type MapPoint, type RailNode } from '@/components';
import { useBooking } from '@/providers/BookingProvider';
import { colors, radius, spacing } from '@/theme';

type Phase = 'enroute' | 'arrived';
type Confirm = 'idle' | 'passenger';

const stopName = (i: number, last: number) => (i === 0 ? 'Pickup' : i === last ? 'Final drop' : `Stop ${i}`);

/**
 * Live trip: the bike moves leg by leg across the mock map. Each stop needs both sides to confirm.
 * The movement is simulated here; real GPS over WebSockets replaces it in Step 3.
 */
export default function Trip() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { stops, legs, selectedRider } = useBooking();
  const toast = useToast();
  const last = stops.length - 1;
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('enroute');
  const [bike, setBike] = useState<MapPoint>({ x: stops[0].x - 0.16, y: stops[0].y - 0.12 });
  const [confirm, setConfirm] = useState<Confirm>('idle');

  useEffect(() => {
    if (phase !== 'enroute') return;
    const from = index === 0 ? { x: stops[0].x - 0.16, y: stops[0].y - 0.12 } : { x: stops[index - 1].x, y: stops[index - 1].y };
    const to = { x: stops[index].x, y: stops[index].y };
    let t = 0;
    setBike(from);
    const id = setInterval(() => {
      t += 0.045;
      if (t >= 1) {
        clearInterval(id);
        setBike(to);
        setPhase('arrived');
        return;
      }
      setBike({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
    }, 110);
    return () => clearInterval(id);
  }, [phase, index, stops]);

  useEffect(() => {
    if (phase === 'arrived') {
      setBike({ x: stops[index].x, y: stops[index].y });
      setConfirm('idle');
    }
  }, [phase, index, stops]);

  const advance = useCallback(() => {
    setConfirm('idle');
    if (index < last) {
      setIndex((i) => i + 1);
      setPhase('enroute');
    } else {
      router.replace('/complete');
    }
  }, [index, last, router]);

  // The rider's confirmation is simulated with a short delay.
  useEffect(() => {
    if (confirm !== 'passenger') return;
    const t = setTimeout(advance, 1200);
    return () => clearTimeout(t);
  }, [confirm, advance]);

  const nodes: RailNode[] = stops.map((s, i) => ({
    label: s.name,
    subtitle: s.address,
    role: s.role,
    status: i < index ? 'done' : i === index ? (phase === 'arrived' ? 'done' : 'current') : 'upcoming',
  }));
  const legLabels = legs.map((l) => `${l.minutes} min · ${l.km.toFixed(1)} km`);
  const headline =
    phase === 'enroute'
      ? index === 0
        ? 'Rider arriving to pickup'
        : `On the way to ${stopName(index, last)}`
      : index === last
        ? 'Ride complete!'
        : `Arrived at ${stopName(index, last)}`;
  const progress = Math.min(1, index / last);
  const legNo = Math.min(index + (phase === 'arrived' ? 0 : 1), last);

  return (
    <View style={styles.root}>
      <View style={styles.mapWrap}>
        <MockMap
          stops={stops.map((s) => ({ x: s.x, y: s.y, role: s.role }))}
          vehicle={bike}
          dim
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.banner, { top: insets.top + spacing.md }]}>
          <View style={styles.bannerDot} />
          <View style={{ flex: 1 }}>
            <MotoText variant="label" color={colors.brandPrimary}>{`LEG ${legNo}/${last} · LIVE`}</MotoText>
            <MotoText variant="h3" numberOfLines={1} style={{ fontSize: 16 }}>
              {headline}
            </MotoText>
          </View>
          <MaterialCommunityIcons name="motorbike" size={22} color={colors.brandPrimary} />
        </View>
      </View>

      <View style={[styles.panel, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.progressRow}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <MotoText variant="label" color={colors.brandPrimary}>{`${Math.round(progress * 100)}%`}</MotoText>
        </View>
        <View style={styles.actionsRow}>
          <Pressable
            testID="trip-chat"
            onPress={() => router.push({ pathname: '/chat-thread', params: { id: selectedRider.id } })}
            style={styles.miniAction}
          >
            <MaterialCommunityIcons name="message-text" size={18} color={colors.brandPrimary} />
            <MotoText variant="label">CHAT</MotoText>
          </Pressable>
          <Pressable testID="trip-call" onPress={() => toast.show('Ringing your rider…')} style={styles.miniAction}>
            <MaterialCommunityIcons name="phone" size={18} color={colors.brandPrimary} />
            <MotoText variant="label">CALL</MotoText>
          </Pressable>
          <Pressable testID="trip-sos" onPress={() => router.push('/sos')} style={[styles.miniAction, styles.sos]}>
            <MaterialCommunityIcons name="alarm-light" size={18} color={colors.error} />
            <MotoText variant="label" color={colors.error}>
              SOS
            </MotoText>
          </Pressable>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: spacing.md }}>
          <RouteRail nodes={nodes} legLabels={legLabels} />
        </ScrollView>
        {phase === 'enroute' ? (
          <IgnitionButton
            testID="trip-advance-button"
            label={index === 0 ? 'Confirm Pickup' : `Arrived · ${stopName(index, last)}`}
            icon="map-marker-check"
            onPress={() => setPhase('arrived')}
          />
        ) : (
          <View style={styles.confirmCard}>
            <View style={styles.confirmHead}>
              <MaterialCommunityIcons
                name={index === last ? 'flag-checkered' : 'map-marker-check'}
                size={20}
                color={colors.brandPrimary}
              />
              <MotoText variant="h3" style={{ fontSize: 16, flex: 1 }}>
                {index === last ? 'Trip Complete?' : `Reached ${stopName(index, last)}?`}
              </MotoText>
            </View>
            <MotoText variant="caption">{`${selectedRider.name} says you've arrived. Both of you must confirm.`}</MotoText>
            {confirm === 'passenger' ? (
              <View style={styles.waiting}>
                <MaterialCommunityIcons name="progress-clock" size={18} color={colors.warning} />
                <MotoText variant="bodyStrong" color={colors.warning} style={{ fontSize: 14 }}>
                  Waiting for rider to confirm…
                </MotoText>
              </View>
            ) : (
              <IgnitionButton
                testID="trip-advance-button"
                label={index === last ? 'Confirm Trip Complete' : 'Confirm Arrival'}
                icon="check-bold"
                onPress={() => setConfirm('passenger')}
              />
            )}
          </View>
        )}
      </View>
      {toast.node}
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
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  progressTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.surfaceTertiary, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.brandPrimary },
  actionsRow: { flexDirection: 'row', gap: spacing.sm },
  miniAction: {
    flex: 1,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  sos: { borderColor: colors.error, backgroundColor: 'rgba(255,51,51,0.08)' },
  confirmCard: {
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderLeftWidth: 4,
    borderRadius: radius.md,
    gap: spacing.sm,
  },
  confirmHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  waiting: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 54,
    backgroundColor: colors.surfaceTertiary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
