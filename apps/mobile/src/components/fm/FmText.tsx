import { Children } from "react";
import { Platform, StyleSheet, Text, type TextProps, type TextStyle } from "react-native";

import { fontFamilyFor, useTheme, type FmFont } from "../../theme";

export type FmTextProps = TextProps & {
  font?: FmFont;
  // CSS font-weight as used on the web (e.g. 800 for headings, 650 on one widget).
  weight?: number;
};

// Font family name for a web font + CSS weight (see theme/fonts.ts).
export function fmFont(font: FmFont, weight: number): string {
  const family = fontFamilyFor(font, weight);
  // A browser without a fallback draws missing letters (Cyrillic) in a serif font.
  return Platform.OS === "web" ? `${family}, system-ui, sans-serif` : family;
}

// Barlow Condensed and DM Sans have no Cyrillic. Left alone, a phone swaps only those
// letters, at the wrong weight and mixed with ours, so Russian text uses the system
// font as a whole.
const hasCyrillic = (children: React.ReactNode) =>
  Children.toArray(children).some((c) => typeof c === "string" && /[\u0400-\u04FF]/.test(c));

function fontStyle(font: FmFont, weight: number, children: React.ReactNode): TextStyle {
  return hasCyrillic(children)
    ? { fontWeight: String(Math.round(weight / 100) * 100) as TextStyle["fontWeight"] }
    : { fontFamily: fmFont(font, weight) };
}

// Text with the app fonts. Weight is resolved to a loaded family name, so any
// `fontWeight` in the incoming style is dropped: Android ignores it for custom
// fonts and iOS would synthesise a second bold on top of the heavy family.
export function FmText({
  font = "body",
  weight = 400,
  style,
  ...rest
}: FmTextProps) {
  const { colors } = useTheme();
  const { fontWeight: _ignored, ...flat } = StyleSheet.flatten(style) ?? {};
  return (
    <Text
      {...rest}
      style={[
        { color: colors.textPrimary },
        flat,
        fontStyle(font, weight, rest.children),
      ]}
    />
  );
}
