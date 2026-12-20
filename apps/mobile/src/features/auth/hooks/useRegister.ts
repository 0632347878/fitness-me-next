import { useMutation } from "@tanstack/react-query";
import type { RegisterInput } from "@fitness-me/shared/auth";

import { useAuth } from "../../../lib/auth-context";

// Port of apps/web/src/features/auth/hooks/useRegister.ts. `register` in the
// auth context drops `confirmPassword` before sending, as the web form does.
export function useRegister() {
  const { register } = useAuth();

  return useMutation<void, Error, RegisterInput>({
    mutationFn: register,
    // TODO(5.2): onboarding (web useRegister.ts:22-23). Until then the route guard
    // lands a new account on the dashboard.
  });
}
