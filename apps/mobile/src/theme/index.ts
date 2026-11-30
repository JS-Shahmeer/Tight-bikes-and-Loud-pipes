/**
 * Design tokens for Tight Bikes & Loud Pipes.
 * Values match the reference mock: lime-on-black, Rajdhani display type, IBM Plex Sans body.
 */
export const colors = {
  surface: '#0A0A0A',
  onSurface: '#FFFFFF',
  surfaceSecondary: '#161616',
  onSurfaceSecondary: '#EAEAEA',
  surfaceTertiary: '#262626',
  onSurfaceTertiary: '#FFFFFF',
  surfaceInverse: '#FFFFFF',
  onSurfaceInverse: '#0A0A0A',
  brand: '#92D050',
  brandPrimary: '#A6E22E',
  brandHighlight: '#C6FF5A',
  onBrandPrimary: '#0A0A0A',
  brandSecondary: '#EAEAEA',
  onBrandSecondary: '#0A0A0A',
  brandTertiary: '#262626',
  onBrandTertiary: '#A6E22E',
  success: '#A6E22E',
  onSuccess: '#0A0A0A',
  warning: '#FFD700',
  onWarning: '#0A0A0A',
  error: '#FF3333',
  onError: '#FFFFFF',
  info: '#CCCCCC',
  onInfo: '#0A0A0A',
  border: '#333333',
  borderStrong: '#555555',
  divider: '#222222',
  placeholder: '#6B6B6B',
  chromeHi: '#E8E8E8',
  chromeMid: '#9A9A9A',
  chromeLo: '#4A4A4A',
  chromeShadow: '#1C1C1C',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, '2xl': 32, '3xl': 48 } as const;

export const radius = { sm: 0, md: 4, lg: 8, pill: 999 } as const;

export const fonts = {
  displayLight: 'Rajdhani-Light',
  display: 'Rajdhani-Regular',
  displayMedium: 'Rajdhani-Medium',
  displaySemi: 'Rajdhani-SemiBold',
  displayBold: 'Rajdhani-Bold',
  body: 'IBMPlexSans-Regular',
  bodyMedium: 'IBMPlexSans-Medium',
  bodySemi: 'IBMPlexSans-SemiBold',
  bodyBold: 'IBMPlexSans-Bold',
} as const;

export const fontSize = {
  sm: 12,
  base: 14,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 38,
  '5xl': 48,
  '6xl': 64,
} as const;

/** Neon glow used on primary buttons, pins and active cards. */
export const glow = (color: string = colors.brandPrimary, size = 16) => ({
  shadowColor: color,
  shadowOffset: { width: 0, height: 0 },
  shadowOpacity: 0.9,
  shadowRadius: size,
  elevation: 12,
});

export const theme = { colors, spacing, radius, fonts, fontSize, glow };
export type Theme = typeof theme;
