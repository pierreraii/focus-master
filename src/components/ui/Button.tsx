import React from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { clsx } from "clsx";
import { Text } from "./Text";
import { useUITheme } from "./theme/UIThemeContext";

interface ButtonProps {
  title?: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  icon,
  className,
  children,
}: ButtonProps) {
  const { colors } = useUITheme();

  const getVariantStyles = (variant: "primary" | "secondary" | "danger") => {
    switch (variant) {
      case "primary":
        return {
          backgroundColor: colors.accent,
          borderColor: colors.accent,
        };
      case "secondary":
        return {
          backgroundColor: colors.lightBeige,
          borderColor: colors.border,
        };
      case "danger":
        return {
          backgroundColor: colors.error,
          borderColor: colors.error,
        };
      default:
        return {
          backgroundColor: colors.accent,
          borderColor: colors.accent,
        };
    }
  };

  const sizeStyles = {
    sm: { paddingHorizontal: 12, paddingVertical: 8 },
    md: { paddingHorizontal: 16, paddingVertical: 12 },
    lg: { paddingHorizontal: 24, paddingVertical: 16 },
  };

  const getTextColor = (variant: "primary" | "secondary" | "danger") => {
    switch (variant) {
      case "primary":
        return "onDark";
      case "secondary":
        return "primary";
      case "danger":
        return "onDark";
      default:
        return "primary";
    }
  };

  const buttonStyle = StyleSheet.flatten([
    {
      borderRadius: 8,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },
    getVariantStyles(variant),
    sizeStyles[size],
    disabled && { opacity: 0.5 },
  ]);

  return (
    <Pressable onPress={onPress} disabled={disabled} style={buttonStyle}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {!!icon && <View style={{ marginRight: 8 }}>{icon}</View>}
        {children ? (
          children
        ) : (
          <Text
            variant="body"
            color={getTextColor(variant)}
            style={{ fontWeight: "600" }}
          >
            {title}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
