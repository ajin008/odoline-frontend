// features/platform-auth/hooks/use-platform-logout.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { queryKeys } from "@/src/lib/query-keys";
import { platformAuthApi } from "../api/platform-auth-api";

/**
 * Revoke the session server-side (always succeeds; cookies are cleared),
 * drop every cached platform query, and go to the platform login.
 * Navigates even if the request fails (e.g. offline) — `replace` so Back
 * doesn't return to the admin page.
 */
export function usePlatformLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: platformAuthApi.logout,
    onSettled: () => {
      queryClient.removeQueries({ queryKey: queryKeys.platform.all });
      router.replace("/platform/login");
    },
  });
}
