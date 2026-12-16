import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AuthScaffold, IgnitionButton, LabeledDivider, MotoInput, MotoText, SegmentedControl, SocialButton } from '@/components';
import { AuthLink, METHOD_SEGMENTS, PasswordInput, PhoneInput, type AuthMethod } from '@/components/AuthFields';
import { colors, radius, spacing } from '@/theme';

export default function SignUp() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role?: string }>();
  const [method, setMethod] = useState<AuthMethod>('phone');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(true);
  const mode = role === 'rider' ? 'Rider' : 'Passenger';

  const submit = () => {
    if (method === 'phone') {
      router.push({ pathname: '/(auth)/verify', params: { phone: `+1 ${phone || '415 555 0139'}`, flow: 'signup' } });
      return;
    }
    router.push('/(auth)/success');
  };

  return (
    <AuthScaffold
      eyebrow={`Sign up · ${mode} mode`}
      title={'Build your\ngarage pass'}
      subtitle="Verified riders and passengers only. Let's get you plated."
      footerHeight={170}
      footer={
        <>
          <IgnitionButton
            testID="signup-submit-button"
            label={method === 'phone' ? 'Send Code' : 'Create Account'}
            icon="key-variant"
            disabled={!agreed}
            onPress={submit}
          />
          <AuthLink
            testID="go-signin-link"
            text="Got a pass already?"
            cta="SIGN IN"
            onPress={() => router.replace('/(auth)/sign-in')}
          />
        </>
      }
    >
      <SegmentedControl
        segments={METHOD_SEGMENTS}
        value={method}
        onChange={setMethod}
        testIDPrefix="signup-method"
        style={styles.segment}
      />
      <View style={styles.form}>
        <MotoInput
          testID="signup-name-input"
          label="Rider Name / Handle"
          icon="account-outline"
          placeholder="Dizzy Malik"
          autoCapitalize="words"
          value={name}
          onChangeText={setName}
        />
        {method === 'phone' ? (
          <PhoneInput testID="signup-phone-input" label="Phone Number" value={phone} onChangeText={setPhone} />
        ) : (
          <>
            <MotoInput
              testID="signup-email-input"
              label="Email"
              icon="email-outline"
              placeholder="you@loudpipes.io"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <PasswordInput testID="signup-password-input" label="Password" value={password} onChangeText={setPassword} />
          </>
        )}
      </View>

      <Pressable testID="signup-terms-toggle" onPress={() => setAgreed((a) => !a)} style={styles.terms}>
        <View style={[styles.check, agreed && styles.checkOn]}>
          {agreed ? <MaterialCommunityIcons name="check-bold" size={14} color={colors.onBrandPrimary} /> : null}
        </View>
        <MotoText variant="caption" style={styles.termsText}>
          I ride by the{' '}
          <MotoText variant="caption" color={colors.brandPrimary}>
            Rules of the Road
          </MotoText>{' '}
          & Privacy code.
        </MotoText>
      </Pressable>

      <LabeledDivider label="or roll in with" />
      <View style={styles.social}>
        <SocialButton provider="google" testID="signup-google" onPress={() => router.push('/(auth)/success')} />
        <SocialButton provider="apple" testID="signup-apple" onPress={() => router.push('/(auth)/success')} />
      </View>
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  segment: { marginBottom: spacing.xl },
  form: { gap: spacing.lg },
  terms: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg },
  check: {
    width: 22,
    height: 22,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.brandPrimary, borderColor: colors.brandPrimary },
  termsText: { flex: 1 },
  social: { flexDirection: 'row', gap: spacing.md },
});
