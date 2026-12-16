import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usd } from '@tblp/shared';
import { IgnitionButton, MotoText, TabScreenHeader, useToast } from '@/components';
import { REQUESTS, urgencyColor } from '@/data/rider';
import { colors, radius, spacing } from '@/theme';

/** Incoming booking requests with an expiry timer. Accept opens the detail screen; decline removes it. */
export default function RiderRequests() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [requests, setRequests] = useState(REQUESTS);

  const decline = (id: string) => {
    setRequests((r) => r.filter((x) => x.id !== id));
    toast.show('Request declined.');
  };

  return (
    <View style={styles.root}>
      <TabScreenHeader title="Booking Requests" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        {requests.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="engine-off-outline" size={44} color={colors.borderStrong} />
            <MotoText variant="body" style={{ textAlign: 'center' }}>
              No requests yet. Set your availability to get rides.
            </MotoText>
          </View>
        ) : null}
        {requests.map((r) => {
          const tint = urgencyColor(r.urgency);
          return (
            <View key={r.id} style={styles.card}>
              <View style={[styles.timer, { borderColor: tint }]}>
                <MaterialCommunityIcons name="timer-outline" size={13} color={tint} />
                <MotoText variant="label" color={tint}>{`Expires in ${r.expires}`}</MotoText>
              </View>
              <View style={styles.paxRow}>
                <Image source={r.photo} style={styles.avatar} contentFit="cover" />
                <View style={{ flex: 1 }}>
                  <MotoText variant="h3" style={{ fontSize: 16 }}>
                    {r.name}
                  </MotoText>
                  <View style={styles.inline}>
                    <MaterialCommunityIcons name="star" size={12} color={colors.brandPrimary} />
                    <MotoText variant="caption">{`${r.rating.toFixed(1)} · ${r.trips} rides`}</MotoText>
                  </View>
                </View>
                <View style={styles.limeChip}>
                  <MotoText variant="label" color={colors.onBrandPrimary}>
                    {r.type}
                  </MotoText>
                </View>
              </View>
              <View style={styles.inline}>
                <MaterialCommunityIcons name="map-marker-path" size={14} color={colors.brandPrimary} />
                <MotoText variant="body" numberOfLines={1} style={{ flex: 1, fontSize: 13 }}>
                  {`${r.pickup} → ${r.stops.join(' → ')}`}
                </MotoText>
              </View>
              <View style={styles.metaRow}>
                <MotoText variant="caption">{`${r.date} · ${r.time} · ${r.bike}`}</MotoText>
                <View style={styles.limeChip}>
                  <MotoText variant="label" color={colors.onBrandPrimary}>{`~${usd(r.fare)}`}</MotoText>
                </View>
              </View>
              <View style={styles.btns}>
                <Pressable testID={`decline-${r.id}`} onPress={() => decline(r.id)} style={styles.decline}>
                  <MotoText variant="h3" color={colors.info} style={{ fontSize: 14 }}>
                    Decline
                  </MotoText>
                </Pressable>
                <View style={{ flex: 1 }}>
                  <IgnitionButton
                    testID={`accept-${r.id}`}
                    label="Accept Ride"
                    icon="check-bold"
                    onPress={() => router.push({ pathname: '/request-detail', params: { id: r.id } })}
                  />
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>
      {toast.node}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg, gap: spacing.lg },
  empty: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing['3xl'] },
  card: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  paxRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: colors.chromeMid },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  limeChip: {
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  btns: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  decline: {
    height: 58,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
});
