// Platform-neutral design tokens shared by web and mobile (pure TS, no React).
// Colours are copied from the web app: apps/web/src/app/globals.css and
// apps/web/src/components/fm/index.tsx. React Native has no oklch(), so oklch
// values were converted once to sRGB hex with per-channel clipping; 7 values are
// out of the sRGB gamut (dark accent + its dim/mid alphas, dark mobility, light
// flexibility, light mobility, accentGradientEnd).
import type { ExerciseCategory } from "./api";

// apps/web/src/lib/theme-context.tsx:12
export type FmThemeName = "dark" | "light";
export const defaultTheme: FmThemeName = "dark";

// Keys mirror `T` in apps/web/src/components/fm/index.tsx:9-29.
export type FmPalette = {
  bg: string;
  bgCard: string;
  bgInput: string;
  bgCardAlt: string;
  border: string;
  borderLight: string;
  accent: string;
  accentRaw: string;
  accentDim: string;
  accentMid: string;
  strength: string;
  cardio: string;
  flexibility: string;
  mobility: string;
  textPrimary: string;
  textSub: string;
  textMuted: string;
  danger: string;
  success: string;
};

export const palettes: Record<FmThemeName, FmPalette> = {
  // apps/web/src/app/globals.css:5-23
  dark: {
    bg: "#0d0d12", // :5
    bgCard: "#16161f", // :6
    bgCardAlt: "#1a1a26", // :7
    bgInput: "#1e1e2a", // :8
    border: "#2a2a38", // :9
    borderLight: "#222230", // :10
    accent: "#ff7350", // :11 oklch(0.72 0.18 35)
    accentRaw: "#e8854a", // :12
    accentDim: "rgba(255, 115, 80, 0.12)", // :13
    accentMid: "rgba(255, 115, 80, 0.30)", // :14
    strength: "#9884f3", // :15 oklch(0.68 0.16 290)
    cardio: "#e85760", // :16 oklch(0.65 0.18 20)
    flexibility: "#54b66e", // :17 oklch(0.70 0.14 150)
    mobility: "#00abd3", // :18 oklch(0.68 0.14 220)
    success: "#22c55e", // :19
    danger: "#ef4444", // :20
    textPrimary: "#f0ede8", // :21
    textSub: "#8a8898", // :22
    textMuted: "#4a4a5c", // :23
  },
  // apps/web/src/app/globals.css:28-46
  light: {
    bg: "#f2f0eb", // :28
    bgCard: "#ffffff", // :29
    bgCardAlt: "#f7f5f1", // :30
    bgInput: "#eceae5", // :31
    border: "#d4d1ca", // :32
    borderLight: "#e0ded8", // :33
    accent: "#dd5230", // :34 oklch(0.62 0.18 35)
    accentRaw: "#c96a2e", // :35
    accentDim: "rgba(221, 82, 48, 0.10)", // :36
    accentMid: "rgba(221, 82, 48, 0.25)", // :37
    strength: "#6141b9", // :38 oklch(0.48 0.18 290)
    cardio: "#ba293b", // :39 oklch(0.52 0.18 20)
    flexibility: "#007834", // :40 oklch(0.50 0.14 150)
    mobility: "#00739a", // :41 oklch(0.50 0.14 220)
    success: "#16a34a", // :42
    danger: "#dc2626", // :43
    textPrimary: "#1a1a26", // :44
    textSub: "#5a5868", // :45
    textMuted: "#9a98a8", // :46
  },
};

// CAT_COLOR, apps/web/src/components/fm/index.tsx:31-36 (theme independent).
export const categoryColor: Record<ExerciseCategory, string> = {
  STRENGTH: "#5874ea", // oklch(0.60 0.18 270)
  CARDIO: "#e65f2a", // oklch(0.65 0.18 40)
  FLEXIBILITY: "#20b46b", // oklch(0.68 0.16 155)
  MOBILITY: "#20b46b", // oklch(0.68 0.16 155)
};

export const fmConstants = {
  // Text on the primary button: fm.module.css:43,57
  onAccent: "#0d0d12",
  // Avatar gradient end: fm.module.css:95 oklch(0.62 0.22 50)
  accentGradientEnd: "#e64a00",
  // Input placeholder: globals.css:93
  placeholder: "#3a3a4a",
  // Spinner track: fm.module.css:51 border 2px solid rgba(0, 0, 0, 0.2)
  spinnerTrack: "rgba(0, 0, 0, 0.2)",
  // Auth input border: AuthPrimitives.module.css:51,127 border 1.5px solid #3e3e52
  authInputBorder: "#3e3e52",
  // Password strength "Strong" colour: RegisterForm.tsx:22, RegisterForm.module.css:150-151
  strengthStrong: "#4ade80",
  // Account sheet backdrop: AccountPopup.module.css:6 rgba(0, 0, 0, 0.6) (web also blurs 2px; not ported)
  backdrop: "rgba(0, 0, 0, 0.6)",
  // Account sheet shadow colour: AccountPopup.module.css:22 -12px 0 40px rgba(0, 0, 0, 0.5)
  panelShadow: "rgba(0, 0, 0, 0.5)",
} as const;

// Fonts: Barlow Condensed (headings) and DM Sans (body), see globals.css.
export const fontFamily = {
  display: "Barlow Condensed",
  body: "DM Sans",
} as const;

export const fontWeights = {
  display: [700, 900],
  body: [300, 400, 500, 600],
} as const;

// Display font ships only 700 and 900; web weights 600/800 map to these.
export const displayWeightFallback = { 600: 700, 800: 900 } as const;
