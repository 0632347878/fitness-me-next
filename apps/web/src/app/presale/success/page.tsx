import type { Metadata } from "next";
import { PresaleSuccess } from "@/features/payments/components/PresaleSuccess";

export const metadata: Metadata = {
  title: "Repwise — payment received",
  robots: { index: false, follow: false },
};

export default function PresaleSuccessPage() {
  return <PresaleSuccess />;
}
