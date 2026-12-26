import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { AuthTokens, AuthUser, LoginInput, RegisterInput } from "@fitness-me/shared/auth";
import { queryClient } from "./query-client";
import { getToken } from "./token-storage";
import { api } from "./api";
import { clearTokens, saveTokens, setUnauthorizedHandler } from "./api-client";

type AuthContextValue = {
  user: AuthUser | null;
  // A token is stored (or was just issued). Route guards use this, so the app
  // opens without waiting for `/auth/me` to answer.
  signedIn: boolean;
  ready: boolean;
  login: (input: LoginInput) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hasToken, setHasToken] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      queryClient.clear();
      setHasToken(false);
      setUser(null);
    });
    getToken("accessToken")
      .then((accessToken) => accessToken || getToken("refreshToken"))
      .then((token) => {
        setHasToken(Boolean(token));
        setReady(true);
        // Background: the splash does not wait for the network. An
        // unrefreshable 401 flips `hasToken` via the unauthorized handler.
        if (token) api.auth.getMe().then(setUser).catch(() => setUser(null));
      })
      .catch(() => setReady(true));
  }, []);

  async function accept(tokens: AuthTokens) {
    await saveTokens(tokens);
    // A screen still mounted during sign-out can refill the cache with the previous
    // account's data, so it is emptied again before the next one gets in.
    queryClient.clear();
    setHasToken(true);
    setUser(tokens.user);
  }

  const value = useMemo<AuthContextValue>(() => ({
    user,
    signedIn: hasToken,
    ready,
    login: async (input) => accept(await api.auth.login(input)),
    register: async ({ confirmPassword: _, ...input }) => accept(await api.auth.register(input)),
    logout: async () => {
      queryClient.clear();
      // Capture the token first: the server logout runs in the background
      // after the local session is gone.
      const token = await getToken("accessToken");
      await clearTokens();
      setHasToken(false);
      setUser(null);
      void api.auth.logout({ accessToken: token ?? undefined }).catch(() => undefined);
    },
  }), [user, hasToken, ready]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
