/** Keeps what a decimal field may contain; a comma becomes a dot (RU keyboards). */
export function cleanDecimal(text: string): string {
  const [whole, ...rest] = text.replace(/,/g, ".").replace(/[^\d.]/g, "").split(".");
  return rest.length ? `${whole}.${rest.join("")}` : whole;
}

export function cleanInteger(text: string): string {
  return text.replace(/\D/g, "");
}

/** Empty or incomplete input is `null`, never NaN or 0. */
export function toNumber(text: string): number | null {
  if (!/\d/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}
