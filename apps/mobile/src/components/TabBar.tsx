import type { ColorValue } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { TabsScreenOptions } from 'expo-router/js-tabs';
import { colors, fonts } from '@/theme';

/** Shared bottom-tab styling for the passenger and rider tab bars. */
export const tabScreenOptions: TabsScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.brandPrimary,
  tabBarInactiveTintColor: colors.info,
  tabBarStyle: {
    backgroundColor: colors.surfaceSecondary,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 64,
  },
  tabBarItemStyle: { alignSelf: 'center' },
  tabBarLabelStyle: {
    fontFamily: fonts.displaySemi,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
};

export const tabIcon =
  (name: keyof typeof MaterialCommunityIcons.glyphMap) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <MaterialCommunityIcons name={name} size={size} color={color as string} />
  );
