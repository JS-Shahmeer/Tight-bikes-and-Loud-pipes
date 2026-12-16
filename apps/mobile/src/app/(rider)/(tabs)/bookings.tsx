import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usd, type RiderBooking } from '@tblp/shared';
import { Chip, MotoText, TabScreenHeader } from '@/components';
import { RIDER_BOOKINGS } from '@/data/rider';
import { colors, radius, spacing } from '@/theme';

type Tab = 'upcoming' | 'past';

const statusColor = (b: RiderBooking) =>
  b.status === 'CONFIRMED' ? colors.brandPrimary : b.status === 'COMPLETED' ? colors.info : colors.error;

/** The rider's rides, split into upcoming and past. Confirmed rides can be started from here. */
export default function RiderBookings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('upcoming');
  const rows = RIDER_BOOKINGS.filter((b) => (tab === 'past' ? b.past : !b.past));

  return (
    <View style={styles.root}>
      <TabScreenHeader title="My Rides">
        <View style={styles.tabs}>
          {(['upcoming', 'past'] as const).map((t) => (
            <Chip key={t} testID={`tab-${t}`} label={t} active={tab === t} onPress={() => setTab(t)} />
          ))}
        </View>
      </TabScreenHeader>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        {rows.map((b) => (
          <View key={b.id} style={[styles.card, b.past && { opacity: 0.7 }]}>
            <Image source={b.photo} style={styles.avatar} contentFit="cover" />
            <View style={{ flex: 1, gap: 3 }}>
              <MotoText variant="h3" style={{ fontSize: 16 }}>
                {b.name}
              </MotoText>
              <MotoText variant="caption" numberOfLines={1}>
                {b.stops.join(' → ')}
              </MotoText>
              <MotoText variant="bodyStrong" style={{ fontSize: 14 }}>{`${b.date} · ${b.time}`}</MotoText>
              {b.status === 'CONFIRMED' ? (
                <Pressable
                  testID={`start-${b.id}`}
                  onPress={() => router.push({ pathname: '/active-ride', params: { id: b.id } })}
                  style={styles.startBtn}
                >
                  <MaterialCommunityIcons name="play" size={14} color={colors.onBrandPrimary} />
                  <MotoText variant="label" color={colors.onBrandPrimary}>
                    Start Ride
                  </MotoText>
                </Pressable>
              ) : null}
            </View>
            <View style={{ alignItems: 'flex-end', gap: 6 }}>
              <View style={[styles.chip, { borderColor: statusColor(b) }]}>
                <MotoText variant="label" color={statusColor(b)}>
                  {b.status}
                </MotoText>
              </View>
              {b.status !== 'CANCELLED' ? (
                <MotoText variant="h3" color={colors.brandPrimary} style={{ fontSize: 15 }}>
                  {`${b.past ? '' : '~'}${usd(b.fare)}`}
                </MotoText>
              ) : null}
              {!b.past ? (
                <MotoText variant="caption" color={colors.brandPrimary}>
                  {b.when}
                </MotoText>
              ) : null}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  tabs: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  body: { padding: spacing.lg, gap: spacing.md },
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
  },
  avatar: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: colors.chromeMid },
  startBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  chip: { borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: 3 },
});
