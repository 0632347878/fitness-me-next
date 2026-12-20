import { ApiError } from "../../lib/api-client";

// Web reads `error.response.data.message ?? fallback`
// (LoginForm.tsx:15, RegisterForm.tsx:210). Only a server-sent message is
// shown; network errors and the like fall back to the generic copy.
// In development the underlying message is appended so network and storage
// errors are visible; production copy is unchanged.
export function apiErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof ApiError) return err.serverMessage ?? fallback;
  if (__DEV__ && err instanceof Error) return `${fallback}: ${err.message}`;
  return fallback;
}
