// features/platform-auth/utils/platform-auth-errors.ts
import { isAxiosError } from "axios";
import type { PlatformAuthErrorCode } from "../types/platform-auth-types";

/** The backend's error code, "TOO_MANY_REQUESTS" for 429, or null (network / unknown). */
export function getPlatformErrorCode(error: unknown): PlatformAuthErrorCode | null {
  if (!isAxiosError(error) || !error.response) return null;
  if (error.response.status === 429) return "TOO_MANY_REQUESTS";
  const code = (error.response.data as { error?: { code?: string } } | undefined)?.error?.code;
  return (code as PlatformAuthErrorCode | undefined) ?? null;
}

const MESSAGES = new Map<PlatformAuthErrorCode, string>([
  ["INVALID_CREDENTIALS", "Invalid phone or password."],
  ["ADMIN_INACTIVE", "This admin account is disabled."],
  ["TOO_MANY_REQUESTS", "Too many attempts. Try again in 15 minutes."],
  ["TICKET_INVALID", "Session expired, please log in again."],
  ["TOTP_INVALID", "That code didn't match. Wait for the next code in your app and try again."],
  ["BACKUP_CODE_INVALID", "That backup code isn't valid or was already used."],
  ["TOTP_ALREADY_ENABLED", "The authenticator is already set up for this account. Please log in again."],
  ["TOTP_NOT_SET_UP", "Set up the authenticator first, then enter its code."],
  ["VALIDATION_ERROR", "Please check what you entered and try again."],
]);

/**
 * A short, human message for any platform auth error. `overrides` lets a
 * screen word a code for its own context (e.g. TOTP_INVALID on everyday login).
 */
export function getPlatformErrorMessage(
  error: unknown,
  overrides?: Partial<Record<PlatformAuthErrorCode, string>>
): string {
  const code = getPlatformErrorCode(error);
  const override = code && overrides ? new Map(Object.entries(overrides)).get(code) : undefined;
  if (override) return override;
  const message = code ? MESSAGES.get(code) : undefined;
  if (message) return message;
  if (isAxiosError(error) && !error.response) {
    return "Can't reach the server. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}
