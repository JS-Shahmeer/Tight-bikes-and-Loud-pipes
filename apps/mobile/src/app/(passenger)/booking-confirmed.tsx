import { Fragment } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usd } from '@tblp/shared';
import { IgnitionButton, MotoText, useToast } from '@/components';
import { DetailTile, FooterBar } from '@/components/Section';
import { useBooking } from '@/providers/BookingProvider';
import { colors, glow, radius, spacing } from '@/theme';

export default function BookingConfirmed() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { selectedRider, selectedBikeId, stops, rideType, scheduleAt, hourlyFare } = useBooking();
  const toast = useToast();
  const bike = selectedRider.bikes.find((b) => b.id === selectedBikeId) ?? selectedRider.bikes[0];

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + 130 }]}
      >
        <View style={styles.badgeWrap}>
          <View style={[styles.ring, glow(colors.brandPrimary, 26)]} />
          <Animated.View entering={ZoomIn.duration(450)} style={styles.badge}>
            <View style={styles.badgeIcon}>
              <MaterialCommunityIcons name="check-decagram" size={64} color={colors.brandPrimary} />
            </View>
          </Animated.View>
        </View>
        <MotoText variant="hero" style={styles.title}>
          {'Booking\nConfirmed'}
        </MotoText>
        <MotoText variant="body" style={styles.sub}>
          {`${selectedRider.name} accepted your request. Get your gear on.`}
        </MotoText>

        <View style={styles.riderCard}>
          <Image source={selectedRider.photo} style={styles.avatar} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <MotoText variant="h3" style={{ fontSize: 17 }}>
              {selectedRider.name}
            </MotoText>
            <MotoText variant="caption">{`${bike.brand} ${bike.model} · ${bike.engine}`}</MotoText>
          </View>
          <View style={styles.ratingChip}>
            <MaterialCommunityIcons name="star" size={12} color={colors.brandPrimary} />
            <MotoText variant="label" color={colors.brandPrimary}>
              {selectedRider.rating.toFixed(1)}
            </MotoText>
          </View>
        </View>

        <View style={styles.routeRow}>
          {stops.map((s, i) => (
            <Fragment key={s.key}>
              <View style={styles.routeItem}>
                <View style={[styles.dot, i === stops.length - 1 && styles.dotEnd]} />
                <MotoText variant="label" color={colors.onSurface} numberOfLines={1} style={styles.routeLabel}>
                  {s.name.split(' ')[0]}
                </MotoText>
              </View>
              {i < stops.length - 1 ? <View style={styles.routeLine} /> : null}
            </Fragment>
          ))}
        </View>

        <View style={styles.details}>
          <DetailTile icon="clock-outline" label="When" value={rideType === 'asap' ? 'ASAP · within 30 min' : scheduleAt} />
          <DetailTile icon="cash" label="Est. Fare" value={usd(hourlyFare)} />
        </View>

        <View style={styles.actions}>
          <Pressable
            testID="chat-rider-button"
            onPress={() => router.push({ pathname: '/chat-thread', params: { id: selectedRider.id } })}
            style={styles.actionBtn}
          >
            <MaterialCommunityIcons name="message-text" size={20} color={colors.brandPrimary} />
            <MotoText variant="h3" style={{ fontSize: 14 }}>
              Chat
            </MotoText>
          </Pressable>
          <Pressable
            testID="call-rider-button"
            onPress={() => toast.show(`Ringing ${selectedRider.name}…`)}
            style={styles.actionBtn}
          >
            <MaterialCommunityIcons name="phone" size={20} color={colors.brandPrimary} />
            <MotoText variant="h3" style={{ fontSize: 14 }}>
              Call
            </MotoText>
          </Pressable>
        </View>
        <Pressable testID="start-trip-link" onPress={() => router.push('/trip')} style={styles.tripLink}>
          <MotoText variant="label" color={colors.brandPrimary}>
            Track live trip →
          </MotoText>
        </Pressable>
      </ScrollView>
      <FooterBar bottomInset={insets.bottom}>
        <IgnitionButton
          testID="view-rides-button"
          label="View My Rides"
          icon="clipboard-list-outline"
          onPress={() => router.replace('/my-rides')}
        />
      </FooterBar>
      {toast.node}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { paddingHorizontal: spacing.xl, alignItems: 'center' },
  badgeWrap: { alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  ring: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.brandPrimary,
    backgroundColor: 'rgba(166,226,46,0.06)',
  },
  badge: {
    width: 130,
    height: 130,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  badgeIcon: { transform: [{ rotate: '-45deg' }] },
  title: { fontSize: 48, lineHeight: 46, textAlign: 'center', marginTop: spacing.sm },
  sub: { marginTop: spacing.md, textAlign: 'center', maxWidth: '88%' },
  riderCard: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xl,
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.brandPrimary,
  },
  avatar: { width: 52, height: 52, borderRadius: 26, borderWidth: 1.5, borderColor: colors.chromeMid },
  ratingChip: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  routeRow: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg },
  routeItem: { alignItems: 'center', gap: 4, maxWidth: 90 },
  dot: {
    width: 14,
    height: 14,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimary,
    transform: [{ rotate: '45deg' }],
  },
  dotEnd: { backgroundColor: colors.chromeMid },
  routeLabel: { fontSize: 11 },
  routeLine: { flex: 1, height: 2, backgroundColor: colors.brandPrimary, marginBottom: 18 },
  details: { alignSelf: 'stretch', flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  actions: { alignSelf: 'stretch', flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    height: 54,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderRadius: radius.md,
  },
  tripLink: { marginTop: spacing.lg, paddingVertical: spacing.sm },
});
