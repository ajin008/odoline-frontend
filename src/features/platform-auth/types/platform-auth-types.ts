// features/platform-auth/types/platform-auth-types.ts
// Shapes of the platform-admin auth API (odoline-backend, /platform/auth/*).

export interface PlatformAdmin {
  id: string;
  name: string;
  phone: string;
}

/** What the password step says to do next. */
export type PlatformLoginNext = "setup_totp" | "enter_totp";

export interface PlatformLoginPayload {
  phone: string;
  password: string;
}

export interface PlatformLoginResponse {
  next: PlatformLoginNext;
  /** 5-minute halfway ticket. Memory only — never persisted or logged. */
  ticket: string;
}

export interface TotpSetupResponse {
  /** PNG data URL of the otpauth:// QR code. */
  qr_data_url: string;
  /** The secret in groups of 4 for typing by hand. Never persisted. */
  manual_key: string;
}

export interface TotpConfirmPayload {
  ticket: string;
  code: string;
}

export interface TotpConfirmResponse {
  admin: PlatformAdmin;
  /** Shown ONCE. Memory only. */
  backup_codes: string[];
}

/** Everyday login: exactly one of `code` or `backup_code`. */
export type TotpVerifyPayload =
  | { ticket: string; code: string; backup_code?: never }
  | { ticket: string; backup_code: string; code?: never };

export interface TotpVerifyResponse {
  admin: PlatformAdmin;
  backup_codes_remaining: number;
}

export type PlatformAuthErrorCode =
  | "INVALID_CREDENTIALS"
  | "ADMIN_INACTIVE"
  | "TICKET_INVALID"
  | "TOTP_INVALID"
  | "BACKUP_CODE_INVALID"
  | "TOTP_ALREADY_ENABLED"
  | "TOTP_NOT_SET_UP"
  | "REFRESH_INVALID"
  | "UNAUTHENTICATED"
  | "VALIDATION_ERROR"
  | "TOO_MANY_REQUESTS";
