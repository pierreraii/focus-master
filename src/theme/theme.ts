import { COLORS, COLOR_USAGE } from "./colors";

/**
 * WealthSpot Theme Configuration
 * Provides consistent theming across the application
 */

export interface Theme {
  colors: typeof COLORS;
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

export const theme: Theme = {
  colors: COLORS,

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

// Utility functions for accessing theme values
export function getColor(colorKey: keyof typeof COLORS): string {
  const color = COLORS[colorKey];
  return typeof color === "string" ? color : COLORS.trueTurquoise;
}

export function getTextColor(context: "light" | "dark" = "light"): string {
  return context === "light"
    ? COLOR_USAGE.text.primary
    : COLOR_USAGE.text.onDark;
}

export function getBackgroundColor(
  variant: "primary" | "secondary" | "dark" | "card" | "muted" = "primary"
): string {
  return COLOR_USAGE.background[variant];
}

export function getActionColor(
  context: "light" | "dark" = "light",
  state: "normal" | "hover" = "normal"
): string {
  if (context === "light") {
    return state === "normal"
      ? COLOR_USAGE.action.primary
      : COLOR_USAGE.action.primaryHover;
  }
  return state === "normal"
    ? COLOR_USAGE.action.onDark
    : COLOR_USAGE.action.onDarkHover;
}

export function getChartColors(): readonly string[] {
  return COLOR_USAGE.chart;
}

export default theme;
