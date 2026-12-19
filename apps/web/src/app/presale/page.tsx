import type { Metadata } from "next";
import { PresaleLanding } from "@/features/marketing/components/PresaleLanding";

export const metadata: Metadata = {
  title: "Repwise — founding access, $49 once",
  description:
    "Repwise is a workout tracker with science-backed programs, set logging and an exercise library, built solo and in the open. Founding access is $49 once, price locked, with a full refund before public launch.",
  openGraph: {
    title: "Repwise — founding access, $49 once",
    description:
      "Log every set, follow a real program. Founding access: $49 once, lifetime, price locked. Full refund before public launch.",
  },
};

export default function PresalePage() {
  return <PresaleLanding />;
}
