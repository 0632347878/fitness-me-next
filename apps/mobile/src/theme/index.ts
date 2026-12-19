export { ThemeProvider, useTheme } from "./ThemeProvider";
export * from "@fitness-me/shared/tokens";

// Web letter-spacing is in em; React Native needs absolute units.
export function letterSpacing(em: number, fontSize: number): number {
  return em * fontSize;
}

export { fontAssets, fontFamilyFor, type FmFont } from "./fonts";
export { withAlpha } from "./color";
