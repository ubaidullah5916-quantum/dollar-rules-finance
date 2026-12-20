// Shared react-query client (the original build used the space SDK's
// shared instance). One instance for the whole app so the API client can
// invalidate caches when a server action reports a mutation.

import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
