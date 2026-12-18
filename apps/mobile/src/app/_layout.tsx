import { Stack } from "expo-router";

// Temporary root layout. The real shell (providers, auth groups, tab bar)
// is built in slice 3 of docs/plan/mobile-rn-plan.md.
export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
