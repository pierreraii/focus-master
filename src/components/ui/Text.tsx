import React from "react";
import { Text as RNText, TextProps as RNTextProps } from "react-native";
import { useUITheme } from "./theme/UIThemeContext";

export interface TextProps extends RNTextProps {
  variant?:
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "h5"
    | "h6"
    | "body"
    | "bodyLarge"
    | "bodySmall"
    | "bodyExtraSmall"
    | "caption"
    | "overline"
    | "mono"
    | "currency"
    | "currencyLarge";
  color?:
    | "primary"
    | "secondary"
    | "onDark"
    | "success"
    | "warning"
    | "error"
    | "info"
    | "light"
    | "white";
  className?: string;
}

export function Text({
  variant = "body",
  color = "primary",
  children,
  className,
  style,
  ...props
}: TextProps) {
  const { colors } = useUITheme();

  const getTextColor = () => {
    switch (color) {
      case "primary":
        return colors.textPrimary;
      case "secondary":
        return colors.textSecondary;
      case "onDark":
        return colors.textOnDark;
      case "success":
        return colors.success;
      case "warning":
        return colors.warning;
      case "error":
        return colors.error;
      case "info":
        return colors.info;
      case "light":
        return colors.border;
      case "white":
        return colors.textWhite;
      default:
        return colors.textPrimary;
    }
  };

  const getVariantStyle = () => {
    switch (variant) {
      case "h1":
        return {
          fontSize: 28,
          fontWeight: "500" as const,
          fontFamily: "sans-serif",
          lineHeight: 28 * 1.25, // tight line height
        };
      case "h2":
        return {
          fontSize: 24,
          fontWeight: "500" as const,
          fontFamily: "sans-serif",
          lineHeight: 24 * 1.25,
        };
      case "h3":
        return {
          fontSize: 20,
          fontWeight: "500" as const,
          fontFamily: "sans-serif",
          lineHeight: 20 * 1.375,
        };
      case "h4":
        return {
          fontSize: 18,
          fontWeight: "500" as const,
          fontFamily: "sans-serif",
          lineHeight: 18 * 1.375,
        };
      case "h5":
        return {
          fontSize: 16,
          fontWeight: "500" as const,
          fontFamily: "sans-serif",
          lineHeight: 16 * 1.5,
        };
      case "h6":
        return {
          fontSize: 14,
          fontWeight: "500" as const,
          fontFamily: "sans-serif",
          lineHeight: 14 * 1.5,
        };
      case "bodyLarge":
        return {
          fontSize: 16,
          fontWeight: "400" as const,
          fontFamily: "sans-serif",
          lineHeight: 16 * 1.625,
        };
      case "body":
        return {
          fontSize: 14,
          fontWeight: "400" as const,
          fontFamily: "sans-serif",
          lineHeight: 14 * 1.5,
        };
      case "bodySmall":
        return {
          fontSize: 14,
          fontWeight: "300" as const,
          fontFamily: "sans-serif",
          lineHeight: 14 * 1.5,
        };
      case "bodyExtraSmall":
        return {
          fontSize: 10,
          fontWeight: "300" as const,
          fontFamily: "sans-serif",
          lineHeight: 10 * 1.5,
        };
      case "caption":
        return {
          fontSize: 12,
          fontWeight: "400" as const,
          fontFamily: "sans-serif",
          lineHeight: 12 * 1.5,
        };
      case "overline":
        return {
          fontSize: 10,
          fontWeight: "500" as const,
          fontFamily: "sans-serif",
          textTransform: "uppercase" as const,
          lineHeight: 10 * 1.5,
          letterSpacing: 0.5,
        };
      case "mono":
        return {
          fontSize: 14,
          fontWeight: "400" as const,
          fontFamily: "monospace",
          lineHeight: 14 * 1.5,
        };
      case "currency":
        return {
          fontSize: 16,
          fontWeight: "600" as const,
          fontFamily: "monospace",
          lineHeight: 16 * 1.25,
        };
      case "currencyLarge":
        return {
          fontSize: 20,
          fontWeight: "700" as const,
          fontFamily: "monospace",
          lineHeight: 20 * 1.25,
        };
      default:
        return {
          fontSize: 12,
          fontWeight: "400" as const,
          fontFamily: "sans-serif",
          lineHeight: 12 * 1.5,
        };
    }
  };

  const combinedStyle = [
    getVariantStyle(),
    {
      color: getTextColor(),
    },
    style,
  ];

  return (
    <RNText style={combinedStyle} {...props}>
      {children}
    </RNText>
  );
}

// Convenience components for common text variants
export function Heading1(props: Omit<TextProps, "variant">) {
  return <Text variant="h1" {...props} />;
}

export function Heading2(props: Omit<TextProps, "variant">) {
  return <Text variant="h2" {...props} />;
}

export function Heading3(props: Omit<TextProps, "variant">) {
  return <Text variant="h3" {...props} />;
}

export function Heading4(props: Omit<TextProps, "variant">) {
  return <Text variant="h4" {...props} />;
}

export function Heading5(props: Omit<TextProps, "variant">) {
  return <Text variant="h5" {...props} />;
}

export function Heading6(props: Omit<TextProps, "variant">) {
  return <Text variant="h6" {...props} />;
}

export function BodyText(props: Omit<TextProps, "variant">) {
  return <Text variant="body" {...props} />;
}

export function BodyLarge(props: Omit<TextProps, "variant">) {
  return <Text variant="bodyLarge" {...props} />;
}

export function BodySmall(props: Omit<TextProps, "variant">) {
  return <Text variant="bodySmall" {...props} />;
}

export function Caption(props: Omit<TextProps, "variant">) {
  return <Text variant="caption" {...props} />;
}

export function Overline(props: Omit<TextProps, "variant">) {
  return <Text variant="overline" {...props} />;
}

export function MonoText(props: Omit<TextProps, "variant">) {
  return <Text variant="mono" {...props} />;
}

export function CurrencyText(props: Omit<TextProps, "variant">) {
  return <Text variant="currency" {...props} />;
}

export function CurrencyLarge(props: Omit<TextProps, "variant">) {
  return <Text variant="currencyLarge" {...props} />;
}
