import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";

import { AuthProvider, useAuth } from "../lib/auth-context";
import { useConsentGate, useOnboardingGate } from "../lib/gates";
import { LangProvider } from "../lib/lang-context";
import { queryClient } from "../lib/query-client";
import { fontAssets, ThemeProvider, useTheme } from "../theme";

// Keep the splash screen up until the fonts are loaded and auth is restored.
SplashScreen.preventAutoHideAsync().catch(() => {
  // Already hidden (e.g. fast refresh); nothing to do.
});

// Route guards replace the web layout redirects
// (apps/web/src/app/(app)/layout.tsx:56-64). `SafeAreaProvider` comes from
// ExpoRoot, so none is added here.
function ShellRoot({ fontsDone }: { fontsDone: boolean }) {
  const { colors, theme } = useTheme();
  const { signedIn, ready } = useAuth();
  const consent = useConsentGate();
  const onboarding = useOnboardingGate();

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.bg).catch(() => {});
  }, [colors.bg]);

  useEffect(() => {
    if (fontsDone && ready) {
      SplashScreen.hide();
    }
  }, [fontsDone, ready]);

  if (!fontsDone || !ready) {
    return null;
  }

  const appAllowed =
    signedIn && consent.ok && onboarding.ok && consent.ready && onboarding.ready;

  return (
    <>
      <StatusBar style={theme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="dev/kit" />
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={appAllowed}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts(fontAssets);

  useEffect(() => {
    if (error && __DEV__) {
      console.error("Font loading failed", error);
    }
  }, [error]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <LangProvider>
            <ShellRoot fontsDone={Boolean(loaded || error)} />
          </LangProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
