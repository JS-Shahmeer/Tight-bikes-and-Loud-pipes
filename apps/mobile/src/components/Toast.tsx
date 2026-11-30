import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText } from './MotoText';
import { colors, radius, spacing } from '@/theme';

/** Lightweight toast. Render `node` at the end of the screen and call `show(message)`. */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), 2200);
    return () => clearTimeout(t);
  }, [message]);

  const show = useCallback((m: string) => setMessage(m), []);

  const node = message ? (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(220)}
      style={styles.toast}
      pointerEvents="none"
    >
      <View style={styles.dot}>
        <MaterialCommunityIcons name="check-bold" size={14} color={colors.onBrandPrimary} />
      </View>
      <MotoText variant="bodyStrong" style={styles.text} numberOfLines={2}>
        {message}
      </MotoText>
    </Animated.View>
  ) : null;

  return { show, node };
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 120,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceTertiary,
    borderWidth: 1,
    borderColor: colors.brandPrimary,
    borderLeftWidth: 4,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    zIndex: 100,
  },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.brandPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, fontSize: 14 },
});
