"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { readNextFromLocation } from "@/lib/safe-next";
import { loginApi } from "../auth.api";
import type { AuthTokens, LoginInput } from "../auth.schemas";
import type { AxiosError } from "axios";
import { saveAuthTokens } from "@/lib/auth-storage";

export function useLogin() {
  const router = useRouter();

  return useMutation<AuthTokens, AxiosError<{ message: string }>, LoginInput>({
    mutationFn: loginApi,
    onSuccess: (data) => {
      saveAuthTokens(data);
      router.push(readNextFromLocation() ?? "/dashboard");
    },
  });
}

