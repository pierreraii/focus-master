/**
 * WealthSpot Color Palette
 * 
 * Core Colors: Off-black, Paper White, True Turquoise
 * Extended Accents: Used sparingly for charts, illustrations and states
 */

// Core Colors - First-choice palette
export const CORE_COLORS = {
  offBlack: '#091717',
  paperWhite: '#FBFAF4',
  trueTurquoise: '#20808D', // Primary brand color (Brandfetch version)
  trueTurquoiseAlt: '#218090', // Alternative (Brand Archive version)
} as const;

// Extended Accent Set - Used sparingly
export const EXTENDED_ACCENTS = {
  darkTeal: '#13343B',
  mediumTeal: '#2E565D',
  brightCyan: '#20B8CD',
  lightTeal: '#BADFDE',
  creamWhite: '#FCFAF6',
  lightBeige: '#E5E3D4',
  peach: '#FFD2A6',
  rust: '#A94B30',
  burgundy: '#954456',
} as const;

// Semantic Color Mapping
export const SEMANTIC_COLORS = {
  // Success states
  success: EXTENDED_ACCENTS.brightCyan,
  successLight: EXTENDED_ACCENTS.lightTeal,
  
  // Warning states
  warning: EXTENDED_ACCENTS.peach,
  
  // Error states
  error: EXTENDED_ACCENTS.rust,
  errorDark: EXTENDED_ACCENTS.burgundy,
  
  // Info states
  info: CORE_COLORS.trueTurquoise,
  infoDark: EXTENDED_ACCENTS.darkTeal,
  
  // Neutral states
  neutral: EXTENDED_ACCENTS.lightBeige,
  neutralLight: EXTENDED_ACCENTS.creamWhite,
} as const;

// Color Usage Map
export const COLOR_USAGE = {
  // Text colors
  text: {
    primary: CORE_COLORS.offBlack,
    onDark: CORE_COLORS.paperWhite,
    secondary: EXTENDED_ACCENTS.mediumTeal,
  },
  
  // Background colors
  background: {
    primary: CORE_COLORS.paperWhite,
    secondary: EXTENDED_ACCENTS.creamWhite,
    dark: CORE_COLORS.offBlack,
    card: CORE_COLORS.paperWhite,
    muted: EXTENDED_ACCENTS.lightBeige,
  },
  
  // Action colors (buttons, links)
  action: {
    primary: CORE_COLORS.trueTurquoise,
    primaryHover: EXTENDED_ACCENTS.darkTeal,
    onDark: CORE_COLORS.trueTurquoise,
    onDarkHover: EXTENDED_ACCENTS.brightCyan,
  },
  
  // Border colors
  border: {
    light: EXTENDED_ACCENTS.lightBeige,
    medium: EXTENDED_ACCENTS.mediumTeal,
    focus: CORE_COLORS.trueTurquoise,
  },
  
  // Chart colors (for financial data visualization)
  chart: [
    CORE_COLORS.trueTurquoise,
    EXTENDED_ACCENTS.brightCyan,
    EXTENDED_ACCENTS.darkTeal,
    EXTENDED_ACCENTS.mediumTeal,
    EXTENDED_ACCENTS.lightTeal,
    EXTENDED_ACCENTS.peach,
    EXTENDED_ACCENTS.rust,
    EXTENDED_ACCENTS.burgundy,
    EXTENDED_ACCENTS.lightBeige,
  ],
} as const;

// Export all colors for easy access
export const COLORS = {
  ...CORE_COLORS,
  ...EXTENDED_ACCENTS,
  ...SEMANTIC_COLORS,
  usage: COLOR_USAGE,
} as const;

export type ColorKey = keyof typeof COLORS;
export type CoreColorKey = keyof typeof CORE_COLORS;
export type ExtendedAccentKey = keyof typeof EXTENDED_ACCENTS;
export type SemanticColorKey = keyof typeof SEMANTIC_COLORS;
