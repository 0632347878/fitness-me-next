// Web fallback (dev convenience only, not a target): localStorage is not secure
// storage. Guarded for the static-render pass where `window` does not exist.
export type TokenKey = "accessToken" | "refreshToken" | "lang" | "theme" | "onboarded" | "langPending";

export async function getToken(key: TokenKey): Promise<string | null> {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(key);
}

export async function setToken(key: TokenKey, value: string): Promise<void> {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, value);
}

export async function deleteToken(key: TokenKey): Promise<void> {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key);
}
