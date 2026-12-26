import * as SecureStore from "expo-secure-store";

// Native token storage (Keychain / Keystore). The web build uses
// `token-storage.web.ts` (localStorage); web is a dev convenience, not a target.
export type TokenKey = "accessToken" | "refreshToken" | "lang" | "theme" | "onboarded" | "langPending";

export function getToken(key: TokenKey): Promise<string | null> {
  return SecureStore.getItemAsync(key);
}

export function setToken(key: TokenKey, value: string): Promise<void> {
  return SecureStore.setItemAsync(key, value);
}

export function deleteToken(key: TokenKey): Promise<void> {
  return SecureStore.deleteItemAsync(key);
}
