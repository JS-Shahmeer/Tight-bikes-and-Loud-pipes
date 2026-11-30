import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView, KeyboardStickyView } from 'react-native-keyboard-controller';
import { CarbonBackground } from './CarbonBackground';
import { IconButton } from './IconButton';
import { MotoText } from './MotoText';
import { colors, spacing } from '@/theme';

type Props = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  footer?: ReactNode;
  footerHeight?: number;
  onBack?: () => void;
};

/** Shared frame for auth screens: back button, big title block, scrolling form and a sticky footer. */
export function AuthScaffold({ eyebrow, title, subtitle, children, footer, footerHeight = 150, onBack }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <CarbonBackground>
      <View style={[styles.top, { paddingTop: insets.top + spacing.sm }]}>
        <IconButton
          testID="auth-back-button"
          icon="chevron-left"
          iconSize={26}
          onPress={() => (onBack ? onBack() : router.back())}
        />
      </View>
      <KeyboardAwareScrollView
        bottomOffset={footer ? footerHeight + spacing.lg : spacing.xl}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.body,
          { paddingBottom: footer ? footerHeight + spacing.xl : insets.bottom + spacing.xl },
        ]}
      >
        <View style={styles.header}>
          {eyebrow ? (
            <MotoText variant="label" color={colors.brandPrimary}>
              {eyebrow}
            </MotoText>
          ) : null}
          <MotoText variant="h1" style={styles.title}>
            {title}
          </MotoText>
          {subtitle ? (
            <MotoText variant="body" style={styles.subtitle}>
              {subtitle}
            </MotoText>
          ) : null}
        </View>
        {children}
      </KeyboardAwareScrollView>
      {footer ? (
        <KeyboardStickyView offset={{ closed: 0, opened: insets.bottom }}>
          <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>{footer}</View>
        </KeyboardStickyView>
      ) : null}
    </CarbonBackground>
  );
}

const styles = StyleSheet.create({
  top: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  body: { paddingHorizontal: spacing.xl },
  header: { marginBottom: spacing.xl },
  title: { marginTop: spacing.sm, fontSize: 40, lineHeight: 38 },
  subtitle: { marginTop: spacing.sm },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    gap: spacing.md,
  },
});
