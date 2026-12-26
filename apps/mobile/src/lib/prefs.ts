import { getToken, setToken } from "./token-storage";

// Small device preferences. They reuse the token storage, which is already in the
// app, instead of adding a second storage module. Failures are ignored: a lost
// preference only means the default.
export type PrefKey = "lang" | "theme" | "onboarded" | "langPending";

export async function getPref(key: PrefKey): Promise<string | null> {
  try {
    return await getToken(key);
  } catch {
    return null;
  }
}

export async function setPref(key: PrefKey, value: string): Promise<void> {
  try {
    await setToken(key, value);
  } catch {
    // Not saved; nothing depends on it.
  }
}
