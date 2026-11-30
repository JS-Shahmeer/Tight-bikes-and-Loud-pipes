import { useFonts } from 'expo-font';
import {
  Rajdhani_300Light,
  Rajdhani_400Regular,
  Rajdhani_500Medium,
  Rajdhani_600SemiBold,
  Rajdhani_700Bold,
} from '@expo-google-fonts/rajdhani';
import {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
  IBMPlexSans_700Bold,
} from '@expo-google-fonts/ibm-plex-sans';
import { MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';
import { fonts } from './index';

/** Loads the brand typefaces and the icon fonts used across the app. */
export function useAppFonts() {
  return useFonts({
    [fonts.displayLight]: Rajdhani_300Light,
    [fonts.display]: Rajdhani_400Regular,
    [fonts.displayMedium]: Rajdhani_500Medium,
    [fonts.displaySemi]: Rajdhani_600SemiBold,
    [fonts.displayBold]: Rajdhani_700Bold,
    [fonts.body]: IBMPlexSans_400Regular,
    [fonts.bodyMedium]: IBMPlexSans_500Medium,
    [fonts.bodySemi]: IBMPlexSans_600SemiBold,
    [fonts.bodyBold]: IBMPlexSans_700Bold,
    ...MaterialCommunityIcons.font,
    ...FontAwesome.font,
  });
}
