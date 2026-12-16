import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AuthScaffold, IgnitionButton, MotoText, OtpInput } from '@/components';
import { homeFor, useAuth } from '@/providers/AuthProvider';
import { colors, radius, spacing } from '@/theme';

const RESEND_SECONDS = 30;

export default function Verify() {
  const router = useRouter();
  const { signIn, role } = useAuth();
  const { phone, flow } = useLocalSearchParams<{ phone?: string; flow?: string }>();
  const [code, setCode] = useState('');
  const [left, setLeft] = useState(RESEND_SECONDS);
  const complete = code.length === 6;

  useEffect(() => {
    if (left <= 0) return;
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [left]);

  const submit = () => {
    if (!complete) return;
    if (flow === 'signup') {
      router.replace('/(auth)/success');
      return;
    }
    signIn(phone ? { phone } : undefined);
    router.replace(homeFor(role));
  };

  return (
    <AuthScaffold
      eyebrow="Verify"
      title={'Punch in\nthe code'}
      subtitle={`We revved a 6-digit code to ${phone ?? 'your phone'}.`}
      footerHeight={120}
      footer={
        <IgnitionButton
          testID="verify-submit-button"
          label="Verify & Ride"
          icon="shield-check"
          disabled={!complete}
          onPress={submit}
        />
      }
    >
      <View style={styles.otpWrap}>
        <OtpInput value={code} onChange={setCode} />
      </View>
      <View style={styles.hintBox}>
        <MotoText variant="label" color={colors.brandPrimary}>
          Demo code
        </MotoText>
        <MotoText variant="h3" style={{ letterSpacing: 6 }}>
          any 6 digits
        </MotoText>
      </View>
      <View style={styles.resendRow}>
        <MotoText variant="caption">Didn't catch it?</MotoText>
        {left > 0 ? (
          <MotoText variant="label" color={colors.info}>
            {` Resend in 00:${left.toString().padStart(2, '0')}`}
          </MotoText>
        ) : (
          <Pressable testID="verify-resend-button" onPress={() => setLeft(RESEND_SECONDS)} hitSlop={10}>
            <MotoText variant="label" color={colors.brandPrimary}>
              {'  Resend code'}
            </MotoText>
          </Pressable>
        )}
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  otpWrap: { marginTop: spacing.sm },
  hintBox: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.brandPrimary,
    gap: 4,
  },
  resendRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: spacing.xl },
});
