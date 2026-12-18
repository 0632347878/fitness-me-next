// Typed access to public runtime config. Expo inlines EXPO_PUBLIC_* at build time,
// so each variable must be read with its full literal name.
const DEFAULT_API_URL = "https://api.repwise.online";

export const env = {
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? DEFAULT_API_URL).replace(/\/+$/, ""),
} as const;
