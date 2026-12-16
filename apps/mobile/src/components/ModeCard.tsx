import { Pressable, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText } from './MotoText';
import { useAuth } from '@/providers/AuthProvider';
import { colors, radius, spacing } from '@/theme';

/** "Active mode: Passenger [Switch]" card used on the profile and garage screens. */
export function ModeCard({ onSwitched }: { onSwitched?: (role: 'passenger' | 'rider') => void }) {
  const { role, toggleRole } = useAuth();
  const isRider = role === 'rider';
  return (
    <View style={styles.card}>
      <MotoText variant="label">Active mode</MotoText>
      <View style={styles.modeRow}>
        <MaterialCommunityIcons name={isRider ? 'motorbike' : 'map-marker-account'} size={26} color={colors.brandPrimary} />
        <MotoText variant="h2" style={{ flex: 1 }}>
          {isRider ? 'Rider' : 'Passenger'}
        </MotoText>
        <Pressable
          testID="home-role-toggle"
          onPress={() => {
            toggleRole();
            onSwitched?.(isRider ? 'passenger' : 'rider');
          }}
          style={styles.switch}
        >
          <MaterialCommunityIcons name="swap-horizontal-bold" size={18} color={colors.onBrandPrimary} />
          <MotoText variant="label" color={colors.onBrandPrimary} style={{ letterSpacing: 1 }}>
            Switch
          </MotoText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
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
});
