/**
 * WealthSpot Typography System
 * 
 * Centralized font configuration using fonts from assets/font
 */

// Font Family Definitions
export const FONT_FAMILIES = {
  mono: {
    regular: 'BerkeleyMono-Regular',
    bold: 'BerkeleyMono-Bold',
  },
  sans: {
    regular: 'FKGrotesk-Regular',
    medium: 'FKGrotesk-Medium',
  },
  sansNeue: {
    light: 'FKGroteskNeue-Light',
    regular: 'FKGroteskNeue-Regular',
    medium: 'FKGroteskNeue-Medium',
  },
  serif: {
    regular: 'InstrumentSerif-Regular',
  },
  editorial: {
    ultralight: 'PPEditorialNew-Ultralight',
  },
} as const;

// Font Size Scale
export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
  '6xl': 60,
} as const;

// Line Height Scale
export const LINE_HEIGHTS = {
  tight: 1.25,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.625,
  loose: 2,
} as const;

// Font Weight Mapping
export const FONT_WEIGHTS = {
  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

// Typography Variants for Different Use Cases
export const TYPOGRAPHY_VARIANTS = {
  // Headings
  h1: {
    fontFamily: FONT_FAMILIES.editorial.ultralight,
    fontSize: FONT_SIZES['5xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.light,
  },
  h2: {
    fontFamily: FONT_FAMILIES.sansNeue.medium,
    fontSize: FONT_SIZES['4xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.medium,
  },
  h3: {
    fontFamily: FONT_FAMILIES.sansNeue.medium,
    fontSize: FONT_SIZES['3xl'],
    lineHeight: LINE_HEIGHTS.snug,
    fontWeight: FONT_WEIGHTS.medium,
  },
  h4: {
    fontFamily: FONT_FAMILIES.sansNeue.regular,
    fontSize: FONT_SIZES['2xl'],
    lineHeight: LINE_HEIGHTS.snug,
    fontWeight: FONT_WEIGHTS.regular,
  },
  h5: {
    fontFamily: FONT_FAMILIES.sans.medium,
    fontSize: FONT_SIZES.xl,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.medium,
  },
  h6: {
    fontFamily: FONT_FAMILIES.sans.medium,
    fontSize: FONT_SIZES.lg,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.medium,
  },

  // Body Text
  body: {
    fontFamily: FONT_FAMILIES.sans.regular,
    fontSize: FONT_SIZES.base,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.regular,
  },
  bodyLarge: {
    fontFamily: FONT_FAMILIES.sans.regular,
    fontSize: FONT_SIZES.lg,
    lineHeight: LINE_HEIGHTS.relaxed,
    fontWeight: FONT_WEIGHTS.regular,
  },
  bodySmall: {
    fontFamily: FONT_FAMILIES.sans.regular,
    fontSize: FONT_SIZES.sm,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.regular,
  },

  // UI Elements
  button: {
    fontFamily: FONT_FAMILIES.sans.medium,
    fontSize: FONT_SIZES.base,
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.medium,
  },
  buttonSmall: {
    fontFamily: FONT_FAMILIES.sans.medium,
    fontSize: FONT_SIZES.sm,
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.medium,
  },
  buttonLarge: {
    fontFamily: FONT_FAMILIES.sans.medium,
    fontSize: FONT_SIZES.lg,
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.medium,
  },

  // Special Cases
  caption: {
    fontFamily: FONT_FAMILIES.sans.regular,
    fontSize: FONT_SIZES.xs,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.regular,
  },
  overline: {
    fontFamily: FONT_FAMILIES.sans.medium,
    fontSize: FONT_SIZES.xs,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.medium,
    textTransform: 'uppercase' as const,
    letterSpacing: 1.5,
  },
  mono: {
    fontFamily: FONT_FAMILIES.mono.regular,
    fontSize: FONT_SIZES.sm,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.regular,
  },
  monoBold: {
    fontFamily: FONT_FAMILIES.mono.bold,
    fontSize: FONT_SIZES.sm,
    lineHeight: LINE_HEIGHTS.normal,
    fontWeight: FONT_WEIGHTS.bold,
  },

  // Financial Data Display
  currency: {
    fontFamily: FONT_FAMILIES.mono.regular,
    fontSize: FONT_SIZES.lg,
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.regular,
  },
  currencyLarge: {
    fontFamily: FONT_FAMILIES.mono.bold,
    fontSize: FONT_SIZES['2xl'],
    lineHeight: LINE_HEIGHTS.tight,
    fontWeight: FONT_WEIGHTS.bold,
  },
} as const;

// Utility function to get typography styles
export function getTypographyStyle(variant: keyof typeof TYPOGRAPHY_VARIANTS) {
  return TYPOGRAPHY_VARIANTS[variant];
}

// Export types
export type TypographyVariant = keyof typeof TYPOGRAPHY_VARIANTS;
export type FontFamily = keyof typeof FONT_FAMILIES;
export type FontSize = keyof typeof FONT_SIZES;
export type LineHeight = keyof typeof LINE_HEIGHTS;
export type FontWeight = keyof typeof FONT_WEIGHTS;
