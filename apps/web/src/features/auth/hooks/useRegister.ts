"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { readNextFromLocation } from "@/lib/safe-next";
import { registerApi } from "../auth.api";
import type { AuthTokens } from "../auth.schemas";
import type { AxiosError } from "axios";
import { saveAuthTokens } from "@/lib/auth-storage";

export function useRegister() {
  const router = useRouter();

  return useMutation<
    AuthTokens,
    AxiosError<{ message: string }>,
    { email: string; password: string; name?: string }
  >({
    mutationFn: registerApi,
    onSuccess: (data) => {
      // Persist tokens client-side
      saveAuthTokens(data);
      // `next` (e.g. back to the presale checkout) wins; otherwise a new account has
      // no profile yet — onboarding collects it before the app.
      router.push(readNextFromLocation() ?? "/onboarding");
    },
  });
}

