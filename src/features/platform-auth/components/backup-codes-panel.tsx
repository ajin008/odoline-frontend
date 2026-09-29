// features/platform-auth/components/backup-codes-panel.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Download, TriangleAlert } from "lucide-react";
import { useLoginFlow } from "./login-flow-provider";
import { AuthCard, PrimaryButton, SecondaryButton } from "./platform-auth-ui";

/**
 * Shows the 10 backup codes from the confirm response. They exist only in
 * memory (login-flow context) — a reload loses them, by design, and the
 * backend never returns them again.
 */
export function BackupCodesPanel() {
  const router = useRouter();
  const { backupCodes, resetFlow } = useLoginFlow();
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  // Nothing in memory (reload / direct visit): the session exists, move on.
  useEffect(() => {
    if (!backupCodes) router.replace("/platform");
  }, [backupCodes, router]);

  if (!backupCodes) return null; // redirecting

  const asText = backupCodes.join("\n");

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(asText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked — download or write them down instead.
    }
  }

  function download() {
    const body = [
      "Odoline Admin — backup codes",
      `Generated ${new Date().toISOString().slice(0, 10)}`,
      "Each code works once. Keep this file somewhere safe and private.",
      "",
      asText,
      "",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "odoline-admin-backup-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  function finish() {
    router.replace("/platform"); // replace: Back must not return to the codes
    resetFlow();
  }

  return (
    <AuthCard
      eyebrow="Two-step verification"
      title="Save your backup codes"
      description="If you lose your phone, each of these codes lets you sign in once."
    >
      <div className="space-y-5">
        <p
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-warning/30 bg-warning-light px-4 py-3 text-sm font-medium text-ink"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
          These won&apos;t be shown again.
        </p>

        <ul
          aria-label="Backup codes"
          className="grid grid-cols-2 gap-2 rounded-2xl border border-line bg-inset p-3"
        >
          {backupCodes.map((code) => (
            <li
              key={code}
              className="rounded-lg bg-card px-3 py-2.5 text-center font-mono text-sm font-semibold tracking-wider text-ink"
            >
              {code}
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-2">
          <SecondaryButton onClick={copyAll} className="h-11 text-sm">
            {copied ? <Check className="size-4 text-success" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {copied ? "Copied" : "Copy all"}
          </SecondaryButton>
          <SecondaryButton onClick={download} className="h-11 text-sm">
            <Download className="size-4" aria-hidden="true" />
            Download .txt
          </SecondaryButton>
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line px-4 py-3 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={saved}
            onChange={(e) => setSaved(e.target.checked)}
            className="size-4 cursor-pointer accent-accent"
          />
          I&apos;ve saved these codes
        </label>

        <PrimaryButton onClick={finish} disabled={!saved}>
          Continue
        </PrimaryButton>
      </div>
    </AuthCard>
  );
}
