import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { BrandCrest, CarbonBackground, IconButton, IgnitionButton, MotoText } from '@/components';
import { homeFor, useAuth } from '@/providers/AuthProvider';
import { colors, radius, spacing } from '@/theme';

/** Garage pass: shows who is signed in, switches between passenger and rider mode, signs out. */
export default function Menu() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, role, toggleRole, signOut } = useAuth();
  const isRider = role === 'rider';

  return (
    <CarbonBackground>
      <View style={[styles.container, { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.xl }]}>
        <IconButton testID="profile-back-button" icon="chevron-left" iconSize={26} onPress={() => router.back()} />
        <View style={styles.top}>
          <BrandCrest size={110} pulse={false} />
          <MotoText variant="label" color={colors.brandPrimary}>
            Garage pass
          </MotoText>
          <MotoText variant="h1" style={styles.title}>
            {user.name}
          </MotoText>
          <MotoText variant="caption">{user.handle}</MotoText>
        </View>

        <View style={styles.card}>
          <MotoText variant="label">Active mode</MotoText>
          <View style={styles.modeRow}>
            <MaterialCommunityIcons
              name={isRider ? 'motorbike' : 'map-marker-account'}
              size={28}
              color={colors.brandPrimary}
            />
            <MotoText variant="h2" style={{ flex: 1 }}>
              {isRider ? 'Rider' : 'Passenger'}
            </MotoText>
            <Pressable testID="home-role-toggle" onPress={toggleRole} style={styles.switch}>
              <MaterialCommunityIcons name="swap-horizontal-bold" size={18} color={colors.onBrandPrimary} />
              <MotoText variant="label" color={colors.onBrandPrimary} style={{ letterSpacing: 1 }}>
                Switch
              </MotoText>
            </Pressable>
          </View>
        </View>

        <View style={styles.footer}>
          <IgnitionButton
            testID="book-ride-button"
            label={isRider ? 'Go To Dashboard' : 'Book A Ride'}
            icon={isRider ? 'speedometer' : 'map-marker-path'}
            onPress={() => router.replace(homeFor(role))}
          />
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
        </View>
      </View>
    </CarbonBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.xl },
  top: { alignItems: 'center', marginTop: spacing.sm },
  title: { marginTop: spacing.sm, textAlign: 'center', fontSize: 34, lineHeight: 34 },
  card: {
    alignSelf: 'stretch',
    marginTop: spacing['2xl'],
    padding: spacing.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.brandPrimary,
    gap: spacing.md,
  },
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  switch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.brandPrimary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  footer: { alignSelf: 'stretch', flex: 1, justifyContent: 'flex-end', gap: spacing.md },
});
