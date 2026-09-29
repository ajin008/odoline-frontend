// features/platform-auth/hooks/use-totp-setup.ts
import { useMutation } from "@tanstack/react-query";
import { platformAuthApi } from "../api/platform-auth-api";

/**
 * Creates a NEW authenticator secret on every call — so it is a mutation
 * triggered by a button, never a query or an effect (Strict Mode runs effects
 * twice in dev, which would make the QR on screen invalid).
 * gcTime 0: the secret isn't kept in the mutation cache after unmount.
 */
export function useTotpSetup() {
  return useMutation({ mutationFn: platformAuthApi.totpSetup, gcTime: 0 });
}
