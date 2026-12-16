import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthScaffold, IgnitionButton, LabeledDivider, MotoInput, MotoText, SegmentedControl, SocialButton } from '@/components';
import { AuthLink, METHOD_SEGMENTS, PasswordInput, PhoneInput, type AuthMethod } from '@/components/AuthFields';
import { homeFor, useAuth } from '@/providers/AuthProvider';
import { colors, spacing } from '@/theme';

export default function SignIn() {
  const router = useRouter();
  const { signIn, role } = useAuth();
  const [method, setMethod] = useState<AuthMethod>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const goHome = () => router.replace(homeFor(role));

  const submit = () => {
    if (method === 'phone') {
      router.push({ pathname: '/(auth)/verify', params: { phone: `+1 ${phone || '415 555 0139'}`, flow: 'signin' } });
      return;
    }
    signIn(email ? { email } : undefined);
    goHome();
  };

  return (
    <AuthScaffold
      eyebrow="Welcome back"
      title={'Kick the\nengine over'}
      subtitle="Punch in your number for a one-tap code, or roll with email."
      footerHeight={170}
      footer={
        <>
          <IgnitionButton
            testID="signin-submit-button"
            label={method === 'phone' ? 'Send Code' : 'Sign In'}
            icon="engine"
            onPress={submit}
          />
          <AuthLink
            testID="go-signup-link"
            text="New to the crew?"
            cta="CREATE ACCOUNT"
            onPress={() => router.replace('/(auth)/role-select')}
          />
        </>
      }
    >
      <SegmentedControl
        segments={METHOD_SEGMENTS}
        value={method}
        onChange={setMethod}
        testIDPrefix="signin-method"
        style={styles.segment}
      />
      <View style={styles.form}>
        {method === 'phone' ? (
          <PhoneInput testID="signin-phone-input" label="Phone Number" value={phone} onChangeText={setPhone} />
        ) : (
          <>
            <MotoInput
              testID="signin-email-input"
              label="Email"
              icon="email-outline"
              placeholder="you@loudpipes.io"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <PasswordInput testID="signin-password-input" label="Password" value={password} onChangeText={setPassword} />
            <Pressable testID="forgot-link" onPress={() => router.push('/(auth)/forgot')} style={styles.forgot}>
              <MotoText variant="label" color={colors.brandPrimary}>
                Forgot password?
              </MotoText>
            </Pressable>
          </>
        )}
      </View>
      <LabeledDivider label="or roll in with" />
      <View style={styles.social}>
        <SocialButton
          provider="google"
          testID="signin-google"
          onPress={() => {
            signIn();
            goHome();
          }}
        />
        <SocialButton
          provider="apple"
          testID="signin-apple"
          onPress={() => {
            signIn();
            goHome();
          }}
        />
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  segment: { marginBottom: spacing.xl },
  form: { gap: spacing.lg },
  forgot: { alignSelf: 'flex-end', paddingVertical: spacing.xs },
  social: { flexDirection: 'row', gap: spacing.md },
});
