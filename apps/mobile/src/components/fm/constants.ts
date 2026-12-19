import { categoryColor } from "@fitness-me/shared/tokens";

// Copied from apps/web/src/components/fm/index.tsx:38-43.
export const CAT_LABEL: Record<string, string> = {
  STRENGTH: "Strength",
  CARDIO: "Cardio",
  FLEXIBILITY: "Flexibility",
  MOBILITY: "Mobility",
};

// apps/web/src/components/fm/index.tsx:31-36 (hex values live in shared tokens).
export const CAT_COLOR: Record<string, string> = categoryColor;
