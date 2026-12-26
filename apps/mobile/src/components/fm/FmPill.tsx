import { Pressable, type StyleProp, type ViewStyle } from "react-native";

import { fmConstants, useTheme, withAlpha } from "../../theme";
import { FmCaps } from "./FmCaps";
import { FmText } from "./FmText";

// Selectable pill. `outline` is the exercise filter style, `solid` the program
// filter style, `chip` the onboarding multi-select.
export function FmPill({
  label,
  active,
  onPress,
  variant = "outline",
  activeColor,
  style,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  variant?: "outline" | "solid" | "chip";
  /** #rrggbb; only used by `outline`. */
  activeColor?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const base = {
    accessibilityRole: "button" as const,
    accessibilityState: { selected: active },
    onPress,
    hitSlop: 6,
  };

  if (variant === "solid") {
    return (
      <Pressable
        {...base}
        style={[
          {
            paddingVertical: 8,
            paddingHorizontal: 16,
            borderRadius: 20,
            backgroundColor: active ? colors.accent : colors.bgInput,
          },
          style,
        ]}
      >
        <FmText
          weight={600}
          style={{ fontSize: 13, color: active ? fmConstants.onAccent : colors.textSub }}
        >
          {label}
        </FmText>
      </Pressable>
    );
  }

  if (variant === "chip") {
    return (
      <Pressable
        {...base}
        style={[
          {
            paddingVertical: 11,
            paddingHorizontal: 16,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: active ? colors.accent : colors.border,
            backgroundColor: active ? colors.accentDim : colors.bgCard,
          },
          style,
        ]}
      >
        <FmText
          weight={600}
          style={{ fontSize: 14, color: active ? colors.accent : colors.textSub }}
        >
          {label}
        </FmText>
      </Pressable>
    );
  }

  const tint = activeColor ?? colors.accentRaw;
  return (
    <Pressable
      {...base}
      style={[
        {
          paddingVertical: 6,
          paddingHorizontal: 14,
          borderRadius: 100,
          borderWidth: 1.5,
          borderColor: active ? tint : colors.border,
          backgroundColor: active ? withAlpha(tint, 0.14) : "transparent",
        },
        style,
      ]}
    >
      <FmCaps size={12} em={0.06} color={active ? tint : colors.textSub}>
        {label}
      </FmCaps>
    </Pressable>
  );
}
