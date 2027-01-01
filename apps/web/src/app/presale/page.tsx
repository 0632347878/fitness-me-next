import type { Metadata } from "next";
import { isFeatureEnabled } from "@/lib/feature-flags";
import { PresaleLanding } from "@/features/marketing/components/PresaleLanding";

const TITLE = isFeatureEnabled("presale-checkout")
  ? "Repwise — founding access, $49 once"
  : "Repwise — founding access opens soon";

export const metadata: Metadata = {
  title: TITLE,
  description:
    "Repwise is a workout tracker with science-backed programs, set logging and an exercise library, built solo and in the open. Founding access is $49 once, price locked, with a full refund before public launch.",
  openGraph: {
    title: TITLE,
    description:
      "A program that fits you, every set logged. Founding access: $49 once, lifetime, price locked. Full refund before public launch.",
  },
};

export default function PresalePage() {
  return <PresaleLanding />;
}
