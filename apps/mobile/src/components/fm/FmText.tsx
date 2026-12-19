import { StyleSheet, Text, type TextProps } from "react-native";

import { fontFamilyFor, useTheme, type FmFont } from "../../theme";

export type FmTextProps = TextProps & {
  font?: FmFont;
  // CSS font-weight as used on the web (e.g. 800 for headings, 650 on one widget).
  weight?: number;
};

// Font family name for a web font + CSS weight (see theme/fonts.ts).
export function fmFont(font: FmFont, weight: number): string {
  return fontFamilyFor(font, weight);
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
        { fontFamily: fmFont(font, weight) },
      ]}
    />
  );
}
