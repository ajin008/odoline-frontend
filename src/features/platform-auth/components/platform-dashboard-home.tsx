// features/platform-auth/components/platform-dashboard-home.tsx
"use client";

import { useEffect, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { usePlatformMe } from "../hooks/use-platform-me";
import { usePlatformNotice } from "./platform-notice-provider";

/** /platform — welcome only for now (showroom management is the next plan). */
export function PlatformDashboardHome() {
  const { data: admin } = usePlatformMe();
  const { notice, clearNotice } = usePlatformNotice();
  // Capture the one-time notice on first render, then clear it from context.
  const [oneTimeNotice] = useState(notice);

  useEffect(() => {
    if (oneTimeNotice) clearNotice();
  }, [oneTimeNotice, clearNotice]);

  return (
    <div className="max-w-2xl space-y-6">
      {oneTimeNotice && (
        <p
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning-light px-4 py-3 text-sm font-medium text-ink"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
          {oneTimeNotice}
        </p>
      )}
      <div>
        <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-subtle">Odoline Admin</div>
        <h1 className="font-heading text-[clamp(2rem,4vw,2.75rem)] font-extrabold leading-tight tracking-[-0.035em] text-ink">
          Welcome, {admin?.name}
        </h1>
      </div>
    </div>
  );
}
