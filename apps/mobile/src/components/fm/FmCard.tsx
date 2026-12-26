import { View, type ViewProps } from "react-native";

import { useTheme } from "../../theme";

// Bordered surface shared by the web cards (bg-card, 1px border, radius 14).
export function FmCard({ style, ...rest }: ViewProps) {
  const { colors } = useTheme();
  return (
    <View
      {...rest}
      style={[
        {
          backgroundColor: colors.bgCard,
          borderColor: colors.border,
          borderWidth: 1,
          borderRadius: 14,
        },
        style,
      ]}
    />
  );
}
