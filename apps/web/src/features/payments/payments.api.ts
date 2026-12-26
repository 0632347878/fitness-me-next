import axios from "axios";
import { apiClient } from "@/lib/api-client";
import { getAccessToken } from "@/lib/auth-storage";

export type CheckoutPlan = "founding" | "monthly";

export type PurchaseProduct = "FOUNDING" | "MONTHLY";
export type PurchaseStatus = "PAID" | "REFUNDED" | "ACTIVE" | "CANCELED" | "PAST_DUE";

export interface PaymentStatus {
  userType: "FREE" | "PRO";
  purchases: Array<{ product: PurchaseProduct; status: PurchaseStatus; createdAt: string }>;
}

/** Only call with a logged-in user; the api-client redirects to /login on 401. */
export async function createCheckout(plan: CheckoutPlan): Promise<{ url: string }> {
  const res = await apiClient.post<{ url: string }>("/payments/checkout", { plan });
  return res.data;
}

export async function getPaymentStatus(): Promise<PaymentStatus> {
  const res = await apiClient.get<PaymentStatus>("/payments/status");
  return res.data;
}

export type CheckoutErrorKind = "already-owned" | "unavailable" | "generic";

export function classifyCheckoutError(err: unknown): CheckoutErrorKind {
  if (axios.isAxiosError(err)) {
    if (err.response?.status === 409) return "already-owned";
    // 404: backend without the payments module deployed yet — same as disabled.
    if (err.response?.status === 503 || err.response?.status === 404) return "unavailable";
  }
  return "generic";
}

export function hasToken(): boolean {
  return !!getAccessToken();
}

/** A purchase that grants access (webhook-confirmed). */
export function activePurchase(status: PaymentStatus): "founding" | "monthly" | null {
  // Most recently created entitling purchase wins.
  const entitling = status.purchases
    .filter(
      (p) =>
        (p.product === "FOUNDING" && p.status === "PAID") ||
        (p.product === "MONTHLY" && p.status === "ACTIVE"),
    )
    .sort((x, y) => Date.parse(y.createdAt) - Date.parse(x.createdAt));
  if (!entitling.length) return null;
  return entitling[0].product === "FOUNDING" ? "founding" : "monthly";
}
