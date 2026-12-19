import { BarlowCondensed_700Bold } from "@expo-google-fonts/barlow-condensed/700Bold";
import { BarlowCondensed_900Black } from "@expo-google-fonts/barlow-condensed/900Black";
import { DMSans_300Light } from "@expo-google-fonts/dm-sans/300Light";
import { DMSans_400Regular } from "@expo-google-fonts/dm-sans/400Regular";
import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_600SemiBold } from "@expo-google-fonts/dm-sans/600SemiBold";
import { fontWeights } from "@fitness-me/shared/tokens";

export type FmFont = "display" | "body";

// Deep imports only: the package root re-exports every weight and style.
// Android ignores `fontWeight` for custom fonts, so each weight is its own
// family and `fontWeight` is never set alongside these families.
export const fontAssets = {
  BarlowCondensed_700Bold,
  BarlowCondensed_900Black,
  DMSans_300Light,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
};

// Keyed by the web tokens' weights: tsc fails if `fontWeights` gains or loses
// a weight without this table following.
type FamilyTable = {
  [F in FmFont]: Record<(typeof fontWeights)[F][number], string>;
};

const familyByWeight: FamilyTable = {
  display: {
    700: "BarlowCondensed_700Bold",
    900: "BarlowCondensed_900Black",
  },
  body: {
    300: "DMSans_300Light",
    400: "DMSans_400Regular",
    500: "DMSans_500Medium",
    600: "DMSans_600SemiBold",
  },
};

// CSS font matching (CSS Fonts 4, "font style matching"), applied to the
// weights the web app actually loads (`fontWeights` in shared tokens):
// - exact match wins;
// - desired 400..500: try weights up to 500 (ascending from desired), then
//   weights below desired (descending), then weights above 500 (ascending);
// - desired < 400: weights below (descending), then above (ascending);
// - desired > 500: weights above (ascending), then below (descending).
// This maps web 600 -> 700 and 800 -> 900 for Barlow Condensed (see
// displayWeightFallback in tokens) and 650 -> 600 for DM Sans.
function matchWeight(available: readonly number[], desired: number): number {
  const sorted = [...available].sort((a, b) => a - b);
  if (sorted.includes(desired)) {
    return desired;
  }
  const below = sorted.filter((w) => w < desired).reverse();
  const above = sorted.filter((w) => w > desired);

  if (desired >= 400 && desired <= 500) {
    const upToFiveHundred = above.filter((w) => w <= 500);
    const beyond = above.filter((w) => w > 500);
    return [...upToFiveHundred, ...below, ...beyond][0];
  }
  if (desired < 400) {
    return [...below, ...above][0];
  }
  return [...above, ...below][0];
}

export function fontFamilyFor(font: FmFont, cssWeight: number): string {
  const weight = matchWeight(fontWeights[font], cssWeight);
  const family = (familyByWeight[font] as Record<number, string>)[weight];
  if (family === undefined) {
    throw new Error(`No font family for ${font} weight ${weight}`);
  }
  return family;
}
