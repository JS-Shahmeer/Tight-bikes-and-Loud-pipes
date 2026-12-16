import { useState } from 'react';
import { Pressable, StyleSheet, View, type TextInputProps } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoInput } from './MotoInput';
import { MotoText } from './MotoText';
import { colors, radius, spacing } from '@/theme';

type FieldProps = Omit<TextInputProps, 'style'> & { label: string; icon?: keyof typeof MaterialCommunityIcons.glyphMap };

/** Phone field with the country-code badge on the right. */
export function PhoneInput({ label, icon = 'phone-outline', ...rest }: FieldProps) {
  return (
    <MotoInput
      label={label}
      icon={icon}
      placeholder="415 555 0139"
      keyboardType="phone-pad"
      rightSlot={
        <View style={styles.badge}>
          <MotoText variant="label" color={colors.brandPrimary}>
            +1
          </MotoText>
        </View>
      }
      {...rest}
    />
  );
}

/** Password field with a show/hide eye toggle. */
export function PasswordInput({ label, icon = 'lock-outline', ...rest }: FieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <MotoInput
      label={label}
      icon={icon}
      placeholder="••••••••"
      secureTextEntry={!visible}
      rightSlot={
        <Pressable onPress={() => setVisible((v) => !v)} hitSlop={10}>
          <MaterialCommunityIcons name={visible ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.info} />
        </Pressable>
      }
      {...rest}
    />
  );
}

/** Centred caption with a lime call-to-action, e.g. "New to the crew? CREATE ACCOUNT". */
export function AuthLink({ text, cta, onPress, testID }: { text: string; cta: string; onPress: () => void; testID?: string }) {
  return (
    <Pressable testID={testID} onPress={onPress} style={styles.centerLink}>
      <MotoText variant="caption">
        {text}{' '}
        <MotoText variant="caption" color={colors.brandPrimary}>
          {cta}
        </MotoText>
      </MotoText>
    </Pressable>
  );
}

export const METHOD_SEGMENTS = [
  { value: 'phone' as const, label: 'phone', icon: 'cellphone' as const },
  { value: 'email' as const, label: 'email', icon: 'email-outline' as const },
];

export type AuthMethod = 'phone' | 'email';

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: colors.surfaceTertiary,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  centerLink: { alignItems: 'center', paddingVertical: spacing.xs },
});
