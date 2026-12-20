import { ApiError } from "../../lib/api-client";

// Web reads `error.response.data.message ?? fallback`
// (LoginForm.tsx:15, RegisterForm.tsx:210). Only a server-sent message is
// shown; network errors and the like fall back to the generic copy.
export function apiErrorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiError && err.serverMessage ? err.serverMessage : fallback;
}
