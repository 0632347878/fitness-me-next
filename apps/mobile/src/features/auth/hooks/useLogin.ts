import { useMutation } from "@tanstack/react-query";
import type { LoginInput } from "@fitness-me/shared/auth";

import { useAuth } from "../../../lib/auth-context";

// Port of apps/web/src/features/auth/hooks/useLogin.ts. The web pushes
// /dashboard on success; here the route guard redirects once `signedIn` flips.
export function useLogin() {
  const { login } = useAuth();

  return useMutation<void, Error, LoginInput>({
    mutationFn: login,
  });
}
