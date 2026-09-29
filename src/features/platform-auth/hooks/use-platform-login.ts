// features/platform-auth/hooks/use-platform-login.ts
import { useMutation } from "@tanstack/react-query";
import { platformAuthApi } from "../api/platform-auth-api";

/** Phone + password → { next, ticket }. gcTime 0: the ticket isn't kept in the mutation cache. */
export function usePlatformLogin() {
  return useMutation({ mutationFn: platformAuthApi.login, gcTime: 0 });
}
