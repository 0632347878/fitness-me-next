import { Redirect } from "expo-router";

import { FmPageLoader } from "../components/fm";
import { useAuth } from "../lib/auth-context";
import { useOnboardingGate } from "../lib/gates";

export default function Index() {
  const { signedIn } = useAuth();
  const onboarding = useOnboardingGate();
  if (!signedIn) return <Redirect href="/login" />;
  if (!onboarding.ready) return <FmPageLoader />;
  return <Redirect href={onboarding.ok ? "/dashboard" : "/onboarding"} />;
}
