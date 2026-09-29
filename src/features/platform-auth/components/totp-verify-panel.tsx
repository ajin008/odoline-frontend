// features/platform-auth/components/totp-verify-panel.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Smartphone } from "lucide-react";
import { FormInput } from "@/src/components/ui/form-input";
import { useTotpVerify } from "../hooks/use-totp-verify";
import {
  backupCodeSchema,
  totpCodeSchema,
  type BackupCodeInput,
  type BackupCodeValues,
  type TotpCodeInput,
  type TotpCodeValues,
} from "../schemas/platform-auth-schemas";
import type { TotpVerifyPayload } from "../types/platform-auth-types";
import { getPlatformErrorCode, getPlatformErrorMessage } from "../utils/platform-auth-errors";
import { useLoginFlow } from "./login-flow-provider";
import { usePlatformNotice } from "./platform-notice-provider";
import { AuthCard, FormAlert, PrimaryButton } from "./platform-auth-ui";

const LOW_BACKUP_CODES = 3;

/** How this screen words each error (differs from first-time setup). */
const VERIFY_MESSAGES = {
  TOTP_INVALID: "Incorrect or expired code.",
  BACKUP_CODE_INVALID: "That backup code isn't valid or was already used.",
  TOO_MANY_REQUESTS: "Too many attempts. Try again in 15 minutes.",
  TICKET_INVALID: "Session expired, please log in again.",
} as const;

/** These mean this login attempt is over — start again at login. */
const RESTART_CODES = new Set(["TICKET_INVALID", "TOTP_NOT_SET_UP"]);

export function TotpVerifyPanel() {
  const router = useRouter();
  const flow = useLoginFlow();
  const { setNotice } = usePlatformNotice();
  const verify = useTotpVerify();
  const [mode, setMode] = useState<"code" | "backup">("code");
  // Synchronous latch: auto-submit + Enter + a click must never send twice.
  const submitting = useRef(false);

  const codeForm = useForm<TotpCodeInput, unknown, TotpCodeValues>({
    resolver: zodResolver(totpCodeSchema),
    defaultValues: { code: "" },
  });
  const backupForm = useForm<BackupCodeInput, unknown, BackupCodeValues>({
    resolver: zodResolver(backupCodeSchema),
    defaultValues: { backupCode: "" },
  });

  // Only reachable mid-login with a ticket for an admin who has TOTP.
  useEffect(() => {
    if (!flow.ticket || flow.next !== "enter_totp") router.replace("/platform/login");
  }, [flow.ticket, flow.next, router]);

  async function submit(payload: TotpVerifyPayload) {
    if (submitting.current) return;
    submitting.current = true;
    try {
      const result = await verify.mutateAsync(payload);
      const left = result.backup_codes_remaining;
      if (left <= LOW_BACKUP_CODES) {
        setNotice(`Only ${left} backup code${left === 1 ? "" : "s"} left. Keep your authenticator safe.`);
      }
      // replace: Back must not return here. No resetFlow() — clearing the
      // ticket would re-trigger the "no ticket → login" effect and race this
      // navigation; leaving /platform/login unmounts the flow state anyway.
      router.replace("/platform");
    } catch (error) {
      const code = getPlatformErrorCode(error);
      if (code && RESTART_CODES.has(code)) {
        flow.resetFlow(getPlatformErrorMessage(error, VERIFY_MESSAGES));
        router.replace("/platform/login");
        return;
      }
      codeForm.resetField("code");
      backupForm.resetField("backupCode");
      submitting.current = false;
    }
  }

  // handleSubmit is created at event time (not during render) because
  // `submit` touches a ref.
  function onCode(event?: React.BaseSyntheticEvent) {
    return codeForm.handleSubmit(({ code }) => submit({ ticket: flow.ticket!, code }))(event);
  }
  function onBackup(event?: React.BaseSyntheticEvent) {
    return backupForm.handleSubmit(({ backupCode }) =>
      submit({ ticket: flow.ticket!, backup_code: backupCode })
    )(event);
  }

  function switchMode(next: "code" | "backup") {
    verify.reset();
    setMode(next);
  }

  if (!flow.ticket) return null; // redirecting

  const busy = verify.isPending;
  const error = verify.isError ? <FormAlert>{getPlatformErrorMessage(verify.error, VERIFY_MESSAGES)}</FormAlert> : null;

  if (mode === "backup") {
    return (
      <AuthCard
        eyebrow="Two-step verification"
        title="Use a backup code"
        description="Enter one of the codes you saved when you set up your authenticator. Each code works once."
      >
        <form onSubmit={onBackup} noValidate className="space-y-5">
          {error}
          <FormInput
            label="Backup code"
            placeholder="XXXX-XXXX"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            className="font-mono text-lg tracking-[0.2em] uppercase"
            error={backupForm.formState.errors.backupCode?.message}
            {...backupForm.register("backupCode")}
          />
          <PrimaryButton type="submit" loading={busy} loadingText="Checking…">
            Sign in
          </PrimaryButton>
          <ModeSwitch onClick={() => switchMode("code")} icon={<Smartphone className="size-4" aria-hidden="true" />}>
            Use your authenticator app instead
          </ModeSwitch>
        </form>
      </AuthCard>
    );
  }

  const codeField = codeForm.register("code");

  // Auto-submit the moment 6 digits are in (spaces allowed while typing).
  function onCodeChange(e: React.ChangeEvent<HTMLInputElement>) {
    void codeField.onChange(e);
    if (/^\d{6}$/.test(e.target.value.replace(/\s/g, ""))) void onCode();
  }

  return (
    <AuthCard
      eyebrow="Two-step verification"
      title="Enter your code"
      description="Open your authenticator app and enter the 6-digit code for Odoline."
    >
      <form onSubmit={onCode} noValidate className="space-y-5">
        {error}
        <FormInput
          label="Authenticator code"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          maxLength={7}
          placeholder="123 456"
          className="font-mono text-lg tracking-[0.3em]"
          error={codeForm.formState.errors.code?.message}
          {...codeField}
          onChange={onCodeChange}
        />
        <PrimaryButton type="submit" loading={busy} loadingText="Checking…">
          Sign in
        </PrimaryButton>
        <ModeSwitch onClick={() => switchMode("backup")} icon={<KeyRound className="size-4" aria-hidden="true" />}>
          Lost your phone? Use a backup code
        </ModeSwitch>
      </form>
    </AuthCard>
  );
}

function ModeSwitch({ onClick, icon, children }: { onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mx-auto flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-ink-muted transition-colors hover:text-ink"
    >
      {icon}
      {children}
    </button>
  );
}
