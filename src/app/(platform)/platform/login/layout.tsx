// app/(platform)/platform/login/layout.tsx
// PUBLIC screens: /platform/login, /setup, /verify, /backup-codes.
// Holds the multi-step login state (ticket, backup codes) IN MEMORY; leaving
// this layout, or reloading, discards it — by design.
import { LoginFlowProvider } from "@/src/features/platform-auth/components/login-flow-provider";
import { PlatformAuthShell } from "@/src/features/platform-auth/components/platform-auth-shell";

export default function PlatformLoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlatformAuthShell>
      <LoginFlowProvider>{children}</LoginFlowProvider>
    </PlatformAuthShell>
  );
}
