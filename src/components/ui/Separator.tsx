import { View } from "react-native";
import { useUITheme } from "./theme/UIThemeContext";

export const Separator = ({ className }: { className?: string }) => {
  const { colors } = useUITheme();

  return (
    <View
      style={{
        height: 1,
        backgroundColor: colors.border,
        marginVertical: 8,
      }}
      className={className}
    />
  );
};
