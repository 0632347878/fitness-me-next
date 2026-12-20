import { QueryClient } from "@tanstack/react-query";

// Same defaults as web: apps/web/src/lib/providers.tsx:18-23.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, retry: 1, networkMode: "always" },
    mutations: { networkMode: "always" },
  },
});
