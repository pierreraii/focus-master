/**
 * WealthSpot Color Palette
 *
 * Core Colors: Off-black, Paper White, True Turquoise
 * Extended Accents: Used sparingly for charts, illustrations and states
 */

// Core Colors - First-choice palette
export const CORE_COLORS = {
  offBlack: "#091717",
  paperWhite: "#FBFAF4",
  trueTurquoise: "#20808D", // Primary brand color (Brandfetch version)
  trueTurquoiseAlt: "#218090", // Alternative (Brand Archive version)
} as const;

// Extended Accent Set - Used sparingly
export const EXTENDED_ACCENTS = {
  darkTeal: "#13343B",
  mediumTeal: "#2E565D",
  brightCyan: "#20B8CD",
  lightTeal: "#BADFDE",
  creamWhite: "#FCFAF6",
  lightBeige: "#E5E3D4",
  peach: "#FFD2A6",
  rust: "#A94B30",
  burgundy: "#954456",
} as const;

// Dark theme colors
export const DARK_COLORS = {
  // Core dark colors
  darkBackground: "#0A0A0A",
  darkSurface: "#1A1A1A",
  darkCard: "#2A2A2A",
  darkBorder: "#3A3A3A",

  // Text colors for dark mode
  darkTextPrimary: "#FFFFFF",
  darkTextSecondary: "#B0B0B0",
  darkTextMuted: "#808080",

  // Dark theme accent colors
  darkAccent: "#20B8CD",
  darkAccentHover: "#1A9BB0",
  darkSuccess: "#4ADE80",
  darkWarning: "#FBBF24",
  darkError: "#F87171",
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

// Light theme color usage
export const LIGHT_COLOR_USAGE = {
  // Text colors
  text: {
    primary: CORE_COLORS.offBlack,
    secondary: EXTENDED_ACCENTS.mediumTeal,
    muted: "#6B7280",
  },

  // Background colors
  background: {
    primary: CORE_COLORS.paperWhite,
    secondary: EXTENDED_ACCENTS.creamWhite,
    card: CORE_COLORS.paperWhite,
    muted: EXTENDED_ACCENTS.lightBeige,
  },

  // Action colors (buttons, links)
  action: {
    primary: CORE_COLORS.trueTurquoise,
    primaryHover: EXTENDED_ACCENTS.darkTeal,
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

// Dark theme color usage
export const DARK_COLOR_USAGE = {
  // Text colors
  text: {
    primary: DARK_COLORS.darkTextPrimary,
    secondary: DARK_COLORS.darkTextSecondary,
    muted: DARK_COLORS.darkTextMuted,
  },

  // Background colors
  background: {
    primary: DARK_COLORS.darkBackground,
    secondary: DARK_COLORS.darkSurface,
    card: DARK_COLORS.darkCard,
    muted: DARK_COLORS.darkBorder,
  },

  // Action colors (buttons, links)
  action: {
    primary: DARK_COLORS.darkAccent,
    primaryHover: DARK_COLORS.darkAccentHover,
  },

  // Border colors
  border: {
    light: DARK_COLORS.darkBorder,
    medium: "#4A4A4A",
    focus: DARK_COLORS.darkAccent,
  },

  // Chart colors (for financial data visualization) - adjusted for dark mode
  chart: [
    DARK_COLORS.darkAccent,
    "#4ADE80", // Green
    "#FBBF24", // Yellow
    "#F87171", // Red
    "#A78BFA", // Purple
    "#FB7185", // Pink
    "#34D399", // Emerald
    "#60A5FA", // Blue
    "#F59E0B", // Amber
  ],
} as const;

// Legacy color usage for backward compatibility
export const COLOR_USAGE = LIGHT_COLOR_USAGE;

// Export all colors for easy access
export const COLORS = {
  ...CORE_COLORS,
  ...EXTENDED_ACCENTS,
  ...SEMANTIC_COLORS,
  ...DARK_COLORS,
  usage: COLOR_USAGE,
} as const;

export type ColorKey = keyof typeof COLORS;
export type CoreColorKey = keyof typeof CORE_COLORS;
export type ExtendedAccentKey = keyof typeof EXTENDED_ACCENTS;
export type SemanticColorKey = keyof typeof SEMANTIC_COLORS;
export type DarkColorKey = keyof typeof DARK_COLORS;
