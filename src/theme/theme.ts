import { COLORS, LIGHT_COLOR_USAGE, DARK_COLOR_USAGE } from "./colors";

/**
 * WealthSpot Theme Configuration
 * Provides consistent theming across the application
 */

export interface Theme {
  colors: typeof COLORS;
  colorUsage: typeof LIGHT_COLOR_USAGE | typeof DARK_COLOR_USAGE;
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  typography: {
    sizes: {
      xs: number;
      sm: number;
      base: number;
      lg: number;
      xl: number;
      xxl: number;
      xxxl: number;
    };
    weights: {
      light: string;
      regular: string;
      medium: string;
      bold: string;
    };
    families: {
      mono: string;
      sans: string;
      serif: string;
    };
  };
}

const baseTheme = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },

  typography: {
    sizes: {
      xs: 12,
      sm: 14,
      base: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 32,
    },
    weights: {
      light: "300",
      regular: "400",
      medium: "500",
      bold: "700",
    },
    families: {
      mono: "BerkeleyMono",
      sans: "FKGrotesk",
      serif: "InstrumentSerif-Regular",
    },
  },
};

export const lightTheme: Theme = {
  ...baseTheme,
  colors: COLORS,
  colorUsage: LIGHT_COLOR_USAGE,
};

export const darkTheme: Theme = {
  ...baseTheme,
  colors: COLORS,
  colorUsage: DARK_COLOR_USAGE,
};

// Legacy theme for backward compatibility
export const theme: Theme = lightTheme;

// Utility functions for accessing theme values
export function getColor(colorKey: keyof typeof COLORS): string {
  const color = COLORS[colorKey];
  return typeof color === "string" ? color : COLORS.trueTurquoise;
}

export function getTextColor(context: "light" | "dark" = "light"): string {
  return context === "light"
    ? LIGHT_COLOR_USAGE.text.primary
    : DARK_COLOR_USAGE.text.primary;
}

export function getBackgroundColor(
  variant: "primary" | "secondary" | "card" | "muted" = "primary",
  context: "light" | "dark" = "light"
): string {
  const colorUsage = context === "light" ? LIGHT_COLOR_USAGE : DARK_COLOR_USAGE;
  return colorUsage.background[variant];
}

export function getActionColor(
  context: "light" | "dark" = "light",
  state: "normal" | "hover" = "normal"
): string {
  const colorUsage = context === "light" ? LIGHT_COLOR_USAGE : DARK_COLOR_USAGE;
  return state === "normal"
    ? colorUsage.action.primary
    : colorUsage.action.primaryHover;
}

export function getChartColors(
  context: "light" | "dark" = "light"
): readonly string[] {
  const colorUsage = context === "light" ? LIGHT_COLOR_USAGE : DARK_COLOR_USAGE;
  return colorUsage.chart;
}

export default theme;
