/**
 * Post-auth redirect target from a `next` query param.
 * Same-origin relative paths only: must start with a single "/", so absolute
 * URLs, protocol-relative `//host` and `/\host` are rejected (open redirect).
 */
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw) return null;
  if (raw.length > 500) return null;
  if (!raw.startsWith("/")) return null;
  if (raw.startsWith("//") || raw.startsWith("/\\")) return null;
  // Control characters / backslashes can be normalised into a host by browsers.
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null;
  if (typeof window !== "undefined") {
    try {
      if (new URL(raw, window.location.origin).origin !== window.location.origin) return null;
    } catch {
      return null;
    }
  }
  return raw;
}

/** Reads and validates `?next=` from the current URL. Client-only. */
export function readNextFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  return safeNextPath(new URLSearchParams(window.location.search).get("next"));
}

/** Builds `/login?next=…` / `/register?next=…` style hrefs. */
export function withNext(path: string, next: string | null): string {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}
