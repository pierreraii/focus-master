import React from "react";
import { TouchableOpacity } from "react-native";
import { Text } from "@/components/ui";
import { useUITheme } from "./theme/UIThemeContext";

interface ChipProps {
  label: string;
  isActive?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function Chip({
  label,
  isActive = false,
  onPress,
  accessibilityLabel,
}: ChipProps) {
  const { colors } = useUITheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: isActive ? colors.accent : colors.background,
      }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isActive }}
    >
      <Text variant="body" color={isActive ? "onDark" : "primary"}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}
