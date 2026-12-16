import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText, RadarPulse } from '@/components';
import { getRider } from '@/data/passenger';
import { useBooking } from '@/providers/BookingProvider';
import { colors, radius, spacing } from '@/theme';

/** Request sent: radar animation while riders are notified. Auto-advances to confirmed in the mock flow. */
export default function BookingPending() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { selectedRider, requestedRiderIds, rideType } = useBooking();
  const riders = [selectedRider, ...requestedRiderIds.map((id) => getRider(id))];
  const window = rideType === 'asap' ? '29:45' : '23:59:45';

  useEffect(() => {
    const t = setTimeout(() => router.replace('/booking-confirmed'), 2600);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl }]}>
      <View style={styles.center}>
        <RadarPulse size={220} />
        <MotoText variant="h1" style={styles.title}>
          Request Sent
        </MotoText>
        <MotoText variant="body" style={styles.sub}>
          Riders are being notified. Hang tight — pipes incoming.
        </MotoText>
        <View style={styles.timer}>
          <MaterialCommunityIcons name="timer-sand" size={16} color={colors.brandPrimary} />
          <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 16, letterSpacing: 2 }}>
            {`${window} to respond`}
          </MotoText>
        </View>
        <View style={styles.chips}>
          {riders.map((r, i) => (
            <Animated.View key={r.id} entering={FadeInDown.delay(i * 100)} style={styles.riderChip}>
              <Image source={r.photo} style={styles.avatar} contentFit="cover" />
              <MotoText variant="bodyStrong" numberOfLines={1} style={{ flex: 1, fontSize: 14 }}>
                {r.name}
              </MotoText>
              <View style={styles.pending}>
                <MaterialCommunityIcons name="clock-outline" size={12} color={colors.warning} />
                <MotoText variant="label" color={colors.warning}>
                  Pending
                </MotoText>
              </View>
            </Animated.View>
          ))}
        </View>
      </View>
      <View style={styles.foot}>
        <MotoText variant="caption" style={{ textAlign: 'center' }}>
          We'll notify you the moment a rider accepts.
        </MotoText>
        <Pressable testID="cancel-request-button" onPress={() => router.replace('/home')} style={styles.cancel}>
          <MotoText variant="h3" color={colors.info} style={{ fontSize: 14 }}>
            Cancel Request
          </MotoText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, paddingHorizontal: spacing.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: spacing.xl, fontSize: 40 },
  sub: { marginTop: spacing.sm, textAlign: 'center', maxWidth: '85%' },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  chips: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.xl },
  riderChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    paddingRight: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  avatar: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: colors.chromeMid },
  pending: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  foot: { gap: spacing.md },
  cancel: { alignItems: 'center', paddingVertical: spacing.sm },
});
