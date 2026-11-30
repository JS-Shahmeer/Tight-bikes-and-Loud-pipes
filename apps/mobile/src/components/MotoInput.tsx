import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { MotoText } from './MotoText';
import { colors, fonts, fontSize, radius, spacing } from '@/theme';

type Props = TextInputProps & {
  label?: string;
  icon?: keyof typeof MaterialCommunityIcons.glyphMap;
  rightSlot?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
};

/** Text field with a lime focus bar on the left edge. */
export function MotoInput({ label, icon, rightSlot, containerStyle, testID, ...rest }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={containerStyle}>
      {label ? (
        <MotoText variant="label" style={styles.label}>
          {label}
        </MotoText>
      ) : null}
      <View style={[styles.field, focused && styles.fieldFocused]}>
        <View style={[styles.leftBar, focused && styles.leftBarActive]} />
        {icon ? (
          <MaterialCommunityIcons
            name={icon}
            size={20}
            color={focused ? colors.brandPrimary : colors.info}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          testID={testID}
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.brandPrimary}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
          {...rest}
        />
        {rightSlot}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { marginBottom: spacing.sm, marginLeft: spacing.xs },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceSecondary,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    height: 56,
    paddingRight: spacing.md,
    overflow: 'hidden',
  },
  fieldFocused: { borderColor: colors.borderStrong, backgroundColor: colors.surfaceTertiary },
  leftBar: { width: 4, height: '100%', backgroundColor: colors.border, marginRight: spacing.md },
  leftBarActive: { backgroundColor: colors.brandPrimary },
  icon: { marginRight: spacing.sm },
  input: {
    flex: 1,
    color: colors.onSurface,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSize.lg,
    height: '100%',
    padding: 0,
  },
});
