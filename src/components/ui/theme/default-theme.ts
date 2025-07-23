export const defaultLightTheme = {
  isDark: false,
  colors: {
    primary: "#091717",
    secondary: "#2E565D",
    accent: "#20808D",
    success: "#20B8CD",
    warning: "#FFD2A6",
    error: "#A94B30",
    info: "#20808D",
    background: "#FBFAF4",
    card: "#FFFFFF",
    border: "#E5E3D4",
    textPrimary: "#091717",
    textSecondary: "#2E565D",
    textOnDark: "#FFFFFF",
    textWhite: "#FFFFFF",
    lightBeige: "#E5E3D4", // Added lightBeige color
  },
};

export const defaultDarkTheme = {
  isDark: true,
  colors: {
    primary: "#FFFFFF",
    secondary: "#B0B0B0",
    accent: "#20B8CD",
    success: "#4ADE80",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#20B8CD",
    background: "#0A0A0A",
    card: "#1A1A1A",
    border: "#3A3A3A",
    textPrimary: "#FFFFFF",
    textSecondary: "#B0B0B0",
    textOnDark: "#FFFFFF",
    textWhite: "#FFFFFF",
    lightBeige: "#3A3A3A", // Added lightBeige color for dark theme
  },
};

export type UITheme = typeof defaultLightTheme;
