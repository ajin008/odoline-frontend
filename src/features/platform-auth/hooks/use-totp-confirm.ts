// features/platform-auth/hooks/use-totp-confirm.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/src/lib/query-keys";
import { platformAuthApi } from "../api/platform-auth-api";

/**
 * First code → TOTP enabled, session cookies set, 10 backup codes returned.
 * The admin is primed into the `platform.me` cache; the backup codes are NOT
 * cached anywhere (gcTime 0) — the caller holds them in memory only.
 */
export function useTotpConfirm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: platformAuthApi.totpConfirm,
    gcTime: 0,
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.platform.me, data.admin);
    },
  });
}
