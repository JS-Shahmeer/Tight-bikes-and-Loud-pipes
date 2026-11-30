import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconButton } from './IconButton';
import { MotoText } from './MotoText';
import { colors, spacing } from '@/theme';

type Props = {
  title: string;
  eyebrow?: string;
  onBack?: () => void;
  right?: ReactNode;
  closeIcon?: boolean;
};

/** Top bar for pushed screens: back (or close) button, optional lime eyebrow, title. */
export function ScreenHeader({ title, eyebrow, onBack, right, closeIcon }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + spacing.sm }]}>
      <IconButton
        testID="header-back-button"
        icon={closeIcon ? 'close' : 'chevron-left'}
        onPress={() => (onBack ? onBack() : router.back())}
      />
      <View style={styles.titleCol}>
        {eyebrow ? (
          <MotoText variant="label" color={colors.brandPrimary}>
            {eyebrow}
          </MotoText>
        ) : null}
        <MotoText variant="h2" numberOfLines={1} style={styles.title}>
          {title}
        </MotoText>
      </View>
      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  titleCol: { flex: 1 },
  title: { fontSize: 22 },
  right: { minWidth: 0 },
});
