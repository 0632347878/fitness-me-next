import { Redirect } from "expo-router";

import { useAuth } from "../lib/auth-context";

// Entry route. Signed out always goes to /login (web: apps/web/src/app/page.tsx
// equivalent); the (app) guards handle consent/onboarding.
export default function Index() {
  const { signedIn } = useAuth();
  return <Redirect href={signedIn ? "/dashboard" : "/login"} />;
}
