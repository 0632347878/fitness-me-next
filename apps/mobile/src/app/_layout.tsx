import { Stack } from "expo-router";

import { ThemeProvider, useTheme } from "../theme";

function ThemedStack() {
  const { colors } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    />
  );
}

// Temporary root layout. The real shell (providers, auth groups, tab bar)
// is built in slice 3 of docs/plan/mobile-rn-plan.md.
export default function RootLayout() {
  return (
    <ThemeProvider>
      <ThemedStack />
    </ThemeProvider>
  );
}
