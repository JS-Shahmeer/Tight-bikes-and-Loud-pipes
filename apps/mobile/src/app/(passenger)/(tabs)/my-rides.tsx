import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usd } from '@tblp/shared';
import { MotoText, TabScreenHeader } from '@/components';
import { getRider, MY_RIDES } from '@/data/passenger';
import { colors, radius, spacing } from '@/theme';

export default function MyRides() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <TabScreenHeader title="My Rides" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.xl }]}
      >
        {MY_RIDES.map((ride) => {
          const rider = getRider(ride.riderId);
          const done = ride.status === 'completed';
          return (
            <Pressable
              key={ride.id}
              testID={`myride-${ride.id}`}
              onPress={() => router.push(done ? '/complete' : '/booking-confirmed')}
              style={styles.card}
            >
              <View style={[styles.statusBar, done && styles.statusDone]} />
              <Image source={rider.photo} style={styles.avatar} contentFit="cover" />
              <View style={{ flex: 1, gap: 3 }}>
                <MotoText variant="h3" numberOfLines={1} style={{ fontSize: 16 }}>
                  {rider.name}
                </MotoText>
                <View style={styles.row}>
                  <MaterialCommunityIcons name="clock-outline" size={13} color={colors.info} />
                  <MotoText variant="caption">{ride.when}</MotoText>
                </View>
                <View style={styles.row}>
                  <MaterialCommunityIcons name="map-marker-path" size={13} color={colors.brandPrimary} />
                  <MotoText variant="caption" numberOfLines={1} style={{ flex: 1 }}>
                    {ride.route}
                  </MotoText>
                </View>
              </View>
              <View style={styles.rightCol}>
                <View style={[styles.statusChip, done && styles.chipDone]}>
                  <MotoText variant="label" color={done ? colors.info : colors.onBrandPrimary}>
                    {ride.status}
                  </MotoText>
                </View>
                <MotoText variant="h3" style={{ fontSize: 16 }}>
                  {usd(ride.fare)}
                </MotoText>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { padding: spacing.lg, gap: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    paddingLeft: spacing.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  statusBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: colors.brandPrimary },
  statusDone: { backgroundColor: colors.borderStrong },
  avatar: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: colors.chromeMid },
  row: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  rightCol: { alignItems: 'flex-end', gap: 6 },
  statusChip: {
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  chipDone: { backgroundColor: colors.surfaceTertiary, borderWidth: 1, borderColor: colors.border },
});
