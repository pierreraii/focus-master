import React from "react";
import { TouchableOpacity } from "react-native";
import { Text } from "@/components/ui";
import { COLORS } from "@/theme/colors";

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
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: isActive
          ? COLORS.usage.action.primary
          : COLORS.usage.background.muted,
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
