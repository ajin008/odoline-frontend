// app/(platform)/platform/(protected)/layout.tsx
// Everything under /platform EXCEPT login/* lives here and requires a
// platform session. The guard renders nothing protected until /me succeeds.
import { PlatformGuard } from "@/src/features/platform-auth/components/platform-guard";
import { PlatformDashboardShell } from "@/src/features/platform-auth/components/platform-dashboard-shell";

export default function PlatformProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <PlatformGuard>
      <PlatformDashboardShell>{children}</PlatformDashboardShell>
    </PlatformGuard>
  );
}
