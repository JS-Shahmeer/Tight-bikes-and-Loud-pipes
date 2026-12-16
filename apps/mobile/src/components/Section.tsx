import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText } from './MotoText';
import { colors, radius, spacing } from '@/theme';

/** Numbered step heading, e.g. "[1] SELECT YOUR MACHINE". */
export function StepTag({ n, title }: { n: number; title: string }) {
  return (
    <View style={styles.stepTag}>
      <View style={styles.stepNum}>
        <MotoText variant="h3" color={colors.onBrandPrimary} style={{ fontSize: 13 }}>
          {String(n)}
        </MotoText>
      </View>
      <MotoText variant="h2" style={{ fontSize: 18 }}>
        {title}
      </MotoText>
    </View>
  );
}

/** Dark bordered panel used for grouped content. Pass `accent` for the lime left edge. */
export function Panel({
  children,
  accent,
  style,
}: {
  children?: ReactNode;
  accent?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.panel, accent && styles.accent, style]}>{children}</View>;
}

/** Icon + label + value tile, e.g. WHEN / EST. FARE. */
export function DetailTile({
  icon,
  label,
  value,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detail}>
      <MaterialCommunityIcons name={icon} size={18} color={colors.brandPrimary} />
      <View style={{ flex: 1 }}>
        <MotoText variant="label" color={colors.info}>
          {label}
        </MotoText>
        <MotoText variant="bodyStrong" numberOfLines={1} style={{ fontSize: 14 }}>
          {value}
        </MotoText>
      </View>
    </View>
  );
}

/** Sticky footer bar that holds the screen's main button. */
export function FooterBar({ children, bottomInset }: { children: ReactNode; bottomInset: number }) {
  return <View style={[styles.footer, { paddingBottom: bottomInset + spacing.md }]}>{children}</View>;
}

const styles = StyleSheet.create({
  stepTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: radius.sm,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  accent: { borderLeftWidth: 4, borderLeftColor: colors.brandPrimary },
  detail: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
});
