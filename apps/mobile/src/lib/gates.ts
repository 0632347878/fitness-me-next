import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { isOnboardingComplete } from "../features/onboarding/onboarding.utils";
import { useUserProfile } from "../features/programs/hooks/usePrograms";
import { useAuth } from "./auth-context";
import { getPref, setPref } from "./prefs";

// Onboarding gate of the signed-in area (web: app/(app)/layout.tsx:35-66).
// Unlike web, someone who finished onboarding on this device gets in without waiting
// for the profile (slow or no network), and a failed request never sends a user back
// to the first step. The device flag is removed with the tokens.
export function useOnboardingGate(): { ready: boolean; ok: boolean } {
  const { signedIn } = useAuth();
  const { data: profile, isError } = useUserProfile({ enabled: signedIn });
  const saved = useQuery({
    queryKey: ["device", "onboarded"],
    queryFn: () => getPref("onboarded"),
    enabled: signedIn,
    staleTime: Infinity,
  });
  const complete = isOnboardingComplete(profile);

  useEffect(() => {
    if (complete) void setPref("onboarded", "1");
  }, [complete]);

  // null = not known yet
  let answer: boolean | null = null;
  if (signedIn) {
    if (profile !== undefined) answer = complete;
    else if (isError || saved.data === "1") answer = true;
  }

  // A retry after a failed request is "not known" again. The last answer stays until
  // then, otherwise the whole app would unmount and typed sets would be lost.
  const [last, setLast] = useState<boolean | null>(null);
  const current = signedIn ? (answer ?? last) : null;
  if (current !== last) setLast(current);

  return { ready: !signedIn || current !== null, ok: current === true };
}
