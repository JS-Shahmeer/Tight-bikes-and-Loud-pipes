import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius } from '@/theme';

type Props = {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress?: () => void;
  size?: number;
  iconSize?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Square bordered icon button, used for back, close and header actions. */
export function IconButton({ icon, onPress, size = 44, iconSize = 24, color = colors.onSurface, style, testID }: Props) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      hitSlop={10}
      style={[styles.btn, { width: size, height: size }, style]}
    >
      <MaterialCommunityIcons name={icon} size={iconSize} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
