import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { IgnitionButton, MotoText } from '@/components';
import { ModeCard } from '@/components/ModeCard';
import { homeFor, useAuth } from '@/providers/AuthProvider';
import { colors, radius, spacing } from '@/theme';

const ROWS: { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string; sub: string }[] = [
  { icon: 'map-marker-star', label: 'Saved Places', sub: 'Home · Work · Gym' },
  { icon: 'credit-card-outline', label: 'Payment Methods', sub: 'Visa •••• 4417 · Cash' },
  { icon: 'history', label: 'Ride History', sub: '42 rides all-time' },
  { icon: 'cog-outline', label: 'Settings', sub: 'Notifications, privacy' },
];

export default function PassengerProfile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, signOut } = useAuth();

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.body, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl }]}
      >
        <View style={styles.head}>
          <Image source={user.avatar} style={styles.avatar} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <MotoText variant="h1" numberOfLines={1} style={styles.name}>
              {user.name}
            </MotoText>
            <MotoText variant="caption">{user.handle}</MotoText>
          </View>
        </View>

        <ModeCard onSwitched={(role) => router.replace(homeFor(role))} />

        <View style={styles.rows}>
          {ROWS.map((r) => (
            <Pressable key={r.label} testID={`profile-${r.label}`} style={styles.row}>
              <View style={styles.rowIcon}>
                <MaterialCommunityIcons name={r.icon} size={20} color={colors.brandPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <MotoText variant="bodyStrong">{r.label}</MotoText>
                <MotoText variant="caption">{r.sub}</MotoText>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={20} color={colors.info} />
            </Pressable>
          ))}
        </View>

        <IgnitionButton
          testID="home-signout-button"
          label="Sign Out"
          icon="power"
          variant="outline"
          onPress={() => {
            signOut();
            router.replace('/(auth)/sign-in');
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  body: { paddingHorizontal: spacing.lg, gap: spacing.lg },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 72, height: 72, borderRadius: radius.md, borderWidth: 2, borderColor: colors.brandPrimary },
  name: { fontSize: 30 },
  rows: {
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
