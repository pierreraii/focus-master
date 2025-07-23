
import React, { createContext, useContext } from "react";
import { UITheme, defaultLightTheme } from "./default-theme";

const UIThemeContext = createContext<UITheme>(defaultLightTheme);

export const UIThemeProvider = UIThemeContext.Provider;

export const useUITheme = () => {
  const context = useContext(UIThemeContext);
  if (context === undefined) {
    throw new Error("useUITheme must be used within a UIThemeProvider");
  }
  return context;
};
