// features/platform-auth/schemas/platform-auth-schemas.ts
import { z } from "zod";

/**
 * 10-digit Indian mobile (starts 6–9). Spaces/dashes and a typed +91 / 91
 * prefix are tolerated and stripped; the backend normalises to +91XXXXXXXXXX.
 */
export const platformLoginSchema = z.object({
  phone: z
    .string()
    .min(1, "Enter your mobile number")
    .transform((v) => {
      const digits = v.replace(/\D/g, "");
      return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
    })
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")),
  password: z
    .string()
    .min(1, "Enter your password")
    .max(128, "Password is too long"),
});

export type PlatformLoginInput = z.input<typeof platformLoginSchema>;
export type PlatformLoginValues = z.output<typeof platformLoginSchema>;

/** 6-digit authenticator code; spaces are ignored. */
export const totpCodeSchema = z.object({
  code: z
    .string()
    .transform((v) => v.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app")),
});

export type TotpCodeInput = z.input<typeof totpCodeSchema>;
export type TotpCodeValues = z.output<typeof totpCodeSchema>;

/**
 * Backup code, typed any way: "abcd-efgh", "ABCDEFGH", "abcd efgh" all become
 * "ABCD-EFGH". The backend normalises too; this just catches typos early.
 */
export const backupCodeSchema = z.object({
  backupCode: z
    .string()
    .transform((v) => v.toUpperCase().replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^[A-Z0-9]{8}$/, "Backup codes look like XXXX-XXXX"))
    .transform((v) => `${v.slice(0, 4)}-${v.slice(4)}`),
});

export type BackupCodeInput = z.input<typeof backupCodeSchema>;
export type BackupCodeValues = z.output<typeof backupCodeSchema>;
