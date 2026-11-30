import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthScaffold, IgnitionButton, MotoText } from '@/components';
import { PasswordInput } from '@/components/AuthFields';
import { colors, spacing } from '@/theme';

/** 0..4: length ≥ 6, has uppercase, has digit, has symbol. */
function strength(pw: string) {
  let s = 0;
  if (pw.length >= 6) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

export default function Reset() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const score = useMemo(() => strength(password), [password]);
  const valid = password.length >= 6 && password === confirm;
  const meterColor = score <= 1 ? colors.error : score === 2 ? colors.warning : colors.brandPrimary;

  return (
    <AuthScaffold
      eyebrow="New key"
      title={'Cut a fresh\npassword'}
      subtitle="Make it tough. Loose passwords get their bikes jacked."
      footerHeight={120}
      footer={
        <IgnitionButton
          testID="reset-submit-button"
          label="Reset Password"
          icon="key-change"
          disabled={!valid}
          onPress={() => router.replace({ pathname: '/(auth)/success', params: { mode: 'reset' } })}
        />
      }
    >
      <View style={styles.form}>
        <PasswordInput testID="reset-password-input" label="New Password" value={password} onChangeText={setPassword} />
        <View style={styles.meterRow}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.meterSeg, i < score && { backgroundColor: meterColor }]} />
          ))}
        </View>
        <PasswordInput
          testID="reset-confirm-input"
          label="Confirm Password"
          icon="lock-check-outline"
          value={confirm}
          onChangeText={setConfirm}
        />
        {confirm.length > 0 && confirm !== password ? (
          <MotoText variant="caption" color={colors.error}>
            Passwords don't match.
          </MotoText>
        ) : null}
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  meterRow: { flexDirection: 'row', gap: spacing.sm, marginTop: -spacing.sm },
  meterSeg: { flex: 1, height: 5, borderRadius: 2, backgroundColor: colors.surfaceTertiary },
});
