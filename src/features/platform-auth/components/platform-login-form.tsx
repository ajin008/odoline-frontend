// features/platform-auth/components/platform-login-form.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2 } from "lucide-react";
import { FormInput } from "@/src/components/ui/form-input";
import { usePlatformLogin } from "../hooks/use-platform-login";
import { usePlatformMe } from "../hooks/use-platform-me";
import {
  platformLoginSchema,
  type PlatformLoginInput,
  type PlatformLoginValues,
} from "../schemas/platform-auth-schemas";
import { getPlatformErrorMessage } from "../utils/platform-auth-errors";
import { useLoginFlow } from "./login-flow-provider";
import { AuthCard, FormAlert, FormNotice, PrimaryButton } from "./platform-auth-ui";

export function PlatformLoginForm() {
  const router = useRouter();
  const flow = useLoginFlow();
  const login = usePlatformLogin();
  // Already signed in? (The client tries a refresh first; failure just means "no".)
  const me = usePlatformMe();

  useEffect(() => {
    if (me.data) router.replace("/platform");
  }, [me.data, router]);

  const form = useForm<PlatformLoginInput, unknown, PlatformLoginValues>({
    resolver: zodResolver(platformLoginSchema),
    defaultValues: { phone: "", password: "" },
  });
  const { errors, isSubmitting } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    flow.clearNotice();
    try {
      const result = await login.mutateAsync(values);
      flow.startFlow(result.ticket, result.next);
      router.push(result.next === "setup_totp" ? "/platform/login/setup" : "/platform/login/verify");
    } catch {
      // Message comes from login.error below; never keep a failed password around.
      form.resetField("password");
    }
  });

  // Checking for an existing session (or redirecting) — don't flash the form.
  if (me.isPending || me.data) {
    return (
      <div role="status" className="flex flex-col items-center gap-3 py-16 text-ink-muted">
        <Loader2 className="size-6 animate-spin text-accent" aria-hidden="true" />
        <span className="text-sm font-medium">Checking your session…</span>
      </div>
    );
  }

  return (
    <AuthCard
      eyebrow="Admin sign-in"
      title="Sign in"
      description="Platform administrators only. You'll confirm with your authenticator app next."
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {flow.notice && <FormNotice>{flow.notice}</FormNotice>}
        {login.isError && <FormAlert>{getPlatformErrorMessage(login.error)}</FormAlert>}

        <FormInput
          label="Mobile number"
          prefix="+91"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="98765 43210"
          error={errors.phone?.message}
          {...form.register("phone")}
        />

        <FormInput
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register("password")}
        />

        <PrimaryButton type="submit" loading={isSubmitting} loadingText="Checking…">
          Continue
          <ArrowRight className="size-4" aria-hidden="true" />
        </PrimaryButton>
      </form>
    </AuthCard>
  );
}
