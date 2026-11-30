import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { AuthScaffold, IgnitionButton, MotoInput, SegmentedControl } from '@/components';
import { METHOD_SEGMENTS, type AuthMethod } from '@/components/AuthFields';
import { spacing } from '@/theme';

export default function Forgot() {
  const router = useRouter();
  const [method, setMethod] = useState<AuthMethod>('phone');
  const [value, setValue] = useState('');
  const phone = method === 'phone';

  return (
    <AuthScaffold
      eyebrow="Recover"
      title={'Lost your\nkeys?'}
      subtitle="Tell us where to send the reset code and we'll get you back in the saddle."
      footerHeight={120}
      footer={
        <IgnitionButton
          testID="forgot-submit-button"
          label="Send Reset Code"
          icon="lock-reset"
          onPress={() => router.push('/(auth)/reset')}
        />
      }
    >
      <SegmentedControl
        segments={METHOD_SEGMENTS}
        value={method}
        onChange={setMethod}
        testIDPrefix="forgot-method"
        style={styles.segment}
      />
      <MotoInput
        testID="forgot-input"
        label={phone ? 'Phone Number' : 'Email'}
        icon={phone ? 'phone-outline' : 'email-outline'}
        placeholder={phone ? '415 555 0139' : 'you@loudpipes.io'}
        keyboardType={phone ? 'phone-pad' : 'email-address'}
        autoCapitalize="none"
        value={value}
        onChangeText={setValue}
      />
    </AuthScaffold>
  );
}

const styles = StyleSheet.create({
  segment: { marginBottom: spacing.xl },
});
