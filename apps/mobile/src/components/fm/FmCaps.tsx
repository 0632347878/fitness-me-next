import type { TextProps } from "react-native";

import { letterSpacing, useTheme } from "../../theme";
import { FmText } from "./FmText";

// Uppercase Barlow Condensed label: the web repeats this font-family, weight,
// letter-spacing and text-transform block in almost every CSS module.
export function FmCaps({
  size,
  weight = 700,
  em = 0,
  color,
  style,
  ...rest
}: TextProps & { size: number; weight?: number; em?: number; color?: string }) {
  const { colors } = useTheme();
  return (
    <FmText
      font="display"
      weight={weight}
      {...rest}
      style={[
        {
          fontSize: size,
          color: color ?? colors.textPrimary,
          letterSpacing: letterSpacing(em, size),
          textTransform: "uppercase",
        },
        style,
      ]}
    />
  );
}
