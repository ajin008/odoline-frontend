// features/platform-auth/hooks/use-totp-verify.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/src/lib/query-keys";
import { platformAuthApi } from "../api/platform-auth-api";

/**
 * Everyday login: ticket + authenticator code OR backup code → session.
 * Primes `platform.me` so the dashboard renders without another request.
 * gcTime 0: the ticket/code in the variables aren't kept in the cache.
 */
export function useTotpVerify() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: platformAuthApi.totpVerify,
    gcTime: 0,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.platform.me, data.admin);
    },
  });
}
