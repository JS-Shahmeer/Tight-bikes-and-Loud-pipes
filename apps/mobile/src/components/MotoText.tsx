import { StyleSheet, Text, type TextProps } from 'react-native';
import { colors, fonts, fontSize } from '@/theme';

export type MotoTextVariant =
  | 'hero'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'label'
  | 'metric'
  | 'body'
  | 'bodyStrong'
  | 'caption';

type Props = TextProps & { variant?: MotoTextVariant; color?: string };

/** Brand typography. Display variants use Rajdhani in caps; body variants use IBM Plex Sans. */
export function MotoText({ variant = 'body', color, style, children, ...rest }: Props) {
  return (
    <Text allowFontScaling={false} style={[styles[variant], color ? { color } : null, style]} {...rest}>
      {children}
    </Text>
  );
}

const base = { color: colors.onSurface };

const styles = StyleSheet.create({
  hero: {
    ...base,
    fontFamily: fonts.displayBold,
    fontSize: fontSize['6xl'],
    lineHeight: fontSize['6xl'],
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  h1: {
    ...base,
    fontFamily: fonts.displayBold,
    fontSize: fontSize['4xl'],
    lineHeight: fontSize['4xl'],
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  h2: { ...base, fontFamily: fonts.displaySemi, fontSize: fontSize['2xl'], letterSpacing: 0.8, textTransform: 'uppercase' },
  h3: { ...base, fontFamily: fonts.displaySemi, fontSize: fontSize.xl, letterSpacing: 0.8, textTransform: 'uppercase' },
  label: {
    ...base,
    fontFamily: fonts.displayMedium,
    fontSize: fontSize.sm,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.info,
  },
  metric: { ...base, fontFamily: fonts.displayBold, fontSize: fontSize['5xl'], letterSpacing: 0.5 },
  body: { ...base, fontFamily: fonts.body, fontSize: fontSize.base, lineHeight: 20, color: colors.onSurfaceSecondary },
  bodyStrong: { ...base, fontFamily: fonts.bodySemi, fontSize: fontSize.lg, lineHeight: 22 },
  caption: { ...base, fontFamily: fonts.body, fontSize: fontSize.sm, color: colors.info, lineHeight: 18 },
});
