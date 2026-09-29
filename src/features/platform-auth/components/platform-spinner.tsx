// features/platform-auth/components/platform-spinner.tsx
import { Loader2 } from "lucide-react";

/** Full-page loading state — used while the session is being checked. */
export function PlatformFullPageSpinner({ label = "Checking your session…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-canvas text-ink-muted">
      <Loader2 className="size-6 animate-spin text-accent" aria-hidden="true" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
