// features/platform-auth/hooks/use-platform-me.ts
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/src/lib/query-keys";
import { platformAuthApi } from "../api/platform-auth-api";

/** The logged-in platform admin (GET /platform/auth/me). Separate from the tenant `me`. */
export function usePlatformMe() {
  return useQuery({
    queryKey: queryKeys.platform.me,
    queryFn: platformAuthApi.me,
    retry: false, // a 401 is handled by the client's refresh → login redirect
    staleTime: 60 * 1000,
    refetchOnWindowFocus: false,
  });
}
