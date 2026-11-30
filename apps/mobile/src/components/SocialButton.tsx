import { Pressable, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { MotoText } from './MotoText';
import { colors, radius, spacing } from '@/theme';

type Props = { provider: 'google' | 'apple'; onPress?: () => void; testID?: string };

export function SocialButton({ provider, onPress, testID }: Props) {
  const apple = provider === 'apple';
  return (
    <Pressable testID={testID} onPress={onPress} style={styles.btn}>
      <FontAwesome name={apple ? 'apple' : 'google'} size={20} color={colors.onSurface} />
      <MotoText variant="h3" style={styles.label}>
        {apple ? 'APPLE' : 'GOOGLE'}
      </MotoText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flex: 1,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  label: { fontSize: 16, letterSpacing: 1.5 },
});
